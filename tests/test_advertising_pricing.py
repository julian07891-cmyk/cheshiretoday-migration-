"""Exercise production checkout bodies without application startup or live services."""
import ast
import asyncio
from datetime import datetime
import logging
from pathlib import Path
import socket
from types import SimpleNamespace
from typing import Optional
from unittest.mock import AsyncMock, Mock

from bson import ObjectId
from fastapi import HTTPException
from pydantic import BaseModel, EmailStr
import pytest
from starlette.requests import Request


SERVER = Path(__file__).resolve().parents[1] / "backend/server.py"
PACKAGES = [
    ("local_starter", "Local Starter", 15, 1, 10),
    ("local_featured", "Local Featured", 29, 2, 20),
    ("local_partner", "Local Partner", 59, 4, 30),
]


@pytest.fixture
def checkout(monkeypatch):
    def forbidden(*args, **kwargs):
        raise AssertionError("External connections are forbidden in advertising QA")

    monkeypatch.setattr(socket.socket, "connect", forbidden)
    monkeypatch.setattr(socket.socket, "connect_ex", forbidden)
    monkeypatch.setattr(socket, "create_connection", forbidden)
    lead_id = ObjectId()
    leads = SimpleNamespace(
        insert_one=AsyncMock(return_value=SimpleNamespace(inserted_id=lead_id)),
        update_one=AsyncMock(), find_one=AsyncMock(),
    )
    transactions = SimpleNamespace(
        insert_one=AsyncMock(), update_one=AsyncMock(), find_one=AsyncMock(),
    )
    session = SimpleNamespace(
        create=Mock(return_value=SimpleNamespace(
            id="cs_offline_fixture", url="https://checkout.example.invalid/fixture")),
        retrieve=Mock(),
    )
    namespace = {
        "BaseModel": BaseModel, "EmailStr": EmailStr, "Optional": Optional,
        "Request": Request, "HTTPException": HTTPException,
        "ObjectId": ObjectId, "datetime": datetime,
        "logger": logging.getLogger("advertising.offline"),
        "STRIPE_API_KEY": "sk_test_offline_fixture",
        "stripe": SimpleNamespace(checkout=SimpleNamespace(Session=session)),
        "db": SimpleNamespace(advertiser_leads=leads, payment_transactions=transactions),
        "send_advertising_payment_confirmation_email": AsyncMock(return_value=True),
    }
    names = {
        "AdvertisingPaymentRequest", "AdvertisingLeadCheckoutRequest",
        "create_advertising_checkout", "create_advertising_checkout_from_lead",
        "get_advertising_payment_status",
    }
    nodes = []
    for node in ast.parse(SERVER.read_text()).body:
        if isinstance(node, ast.Assign) and any(
            isinstance(target, ast.Name) and target.id == "ADVERTISING_PACKAGES"
            for target in node.targets
        ):
            nodes.append(node)
        elif isinstance(node, (ast.ClassDef, ast.AsyncFunctionDef)) and node.name in names:
            node.decorator_list = []
            nodes.append(node)
    assert len(nodes) == len(names) + 1
    exec(compile(ast.Module(body=nodes, type_ignores=[]), str(SERVER), "exec"), namespace)
    return SimpleNamespace(
        ns=namespace, leads=leads, transactions=transactions, session=session,
        lead_id=lead_id, request=Request({"type": "http", "headers": []}),
    )


@pytest.mark.parametrize("package_id,name,amount,weight,priority", PACKAGES)
def test_checkout_uses_authoritative_price_and_preserves_manual_approval(
    checkout, package_id, name, amount, weight, priority
):
    c = checkout
    assert c.ns["ADVERTISING_PACKAGES"][package_id] == {
        "price": amount, "name": name, "duration_days": 30,
        "rotation_weight": weight, "priority": priority,
    }
    payment = c.ns["AdvertisingPaymentRequest"](
        package_id=package_id, origin_url="https://publication.example",
        name="Fixture Advertiser", email="advertiser@example.com",
        business="Fixture Business", amount=1, package_price="£1",
    )
    result = asyncio.run(c.ns["create_advertising_checkout"](c.request, payment))
    args = c.session.create.call_args.kwargs
    assert args["mode"] == "payment"
    assert len(args["line_items"]) == 1
    item = args["line_items"][0]
    assert item["quantity"] == 1
    assert item["price_data"]["currency"] == "gbp"
    assert item["price_data"]["unit_amount"] == amount * 100
    assert "pending Cheshire Today review" in item["price_data"]["product_data"]["description"]
    assert not ({"subscription_data", "discounts", "allow_promotion_codes"} & args.keys())
    lead = c.leads.insert_one.call_args.args[0]
    assert lead["package_price"] == f"£{amount} / 30 days"
    assert lead["active"] is False
    assert lead["status"] == "payment_pending"
    assert lead["payment_status"] == "pending"
    transaction = c.transactions.insert_one.call_args.args[0]
    assert transaction["amount"] == amount
    assert transaction["currency"] == "gbp"
    assert transaction["package_id"] == package_id
    assert transaction["payment_status"] == "initiated"
    assert result["session_id"] == "cs_offline_fixture"
    c.ns["send_advertising_payment_confirmation_email"].assert_not_awaited()


def test_invalid_package_cannot_create_checkout_or_lead(checkout):
    c = checkout
    payment = c.ns["AdvertisingPaymentRequest"](
        package_id="unapproved_discount", origin_url="https://publication.example",
        name="Fixture Advertiser", email="advertiser@example.com",
    )
    with pytest.raises(HTTPException) as error:
        asyncio.run(c.ns["create_advertising_checkout"](c.request, payment))
    assert error.value.status_code == 400
    c.session.create.assert_not_called()
    c.leads.insert_one.assert_not_awaited()


def test_existing_unpaid_pay_later_link_uses_current_package_price(checkout):
    c = checkout
    c.leads.find_one.return_value = {
        "_id": c.lead_id, "package_id": "local_starter", "tier": "Local Starter",
        "name": "Fixture Advertiser", "email": "advertiser@example.com",
        "package_price": "£49 / 30 days", "payment_status": "pending",
    }
    payload = c.ns["AdvertisingLeadCheckoutRequest"](origin_url="https://publication.example")
    asyncio.run(c.ns["create_advertising_checkout_from_lead"]("fixture-token", c.request, payload))
    assert c.session.create.call_args.kwargs["line_items"][0]["price_data"]["unit_amount"] == 1500
    assert c.transactions.insert_one.call_args.args[0]["amount"] == 15
    c.leads.insert_one.assert_not_awaited()


def test_paid_pay_later_link_cannot_start_another_payment(checkout):
    c = checkout
    c.leads.find_one.return_value = {"payment_status": "paid"}
    payload = c.ns["AdvertisingLeadCheckoutRequest"](origin_url="https://publication.example")
    with pytest.raises(HTTPException) as error:
        asyncio.run(c.ns["create_advertising_checkout_from_lead"]("fixture-token", c.request, payload))
    assert error.value.status_code == 400
    c.session.create.assert_not_called()


@pytest.mark.parametrize("paid", [False, True])
def test_payment_status_requires_provider_payment_and_still_does_not_publish(checkout, paid):
    c = checkout
    c.session.retrieve.return_value = SimpleNamespace(
        status="complete" if paid else "open", payment_status="paid" if paid else "unpaid")
    c.transactions.find_one.return_value = {
        "advertiser_lead_id": str(c.lead_id), "payment_status": "initiated", "amount": 15,
    }
    result = asyncio.run(c.ns["get_advertising_payment_status"]("cs_offline_fixture", c.request))
    c.session.retrieve.assert_called_once_with("cs_offline_fixture")
    assert result["success"] is paid
    if paid:
        update = c.leads.update_one.call_args.args[1]["$set"]
        assert update["status"] == "paid_pending_review"
        assert update["payment_status"] == "paid"
        assert "active" not in update
        c.ns["send_advertising_payment_confirmation_email"].assert_awaited_once_with(str(c.lead_id))
    else:
        c.leads.update_one.assert_not_awaited()
        c.ns["send_advertising_payment_confirmation_email"].assert_not_awaited()


def test_provider_session_without_local_transaction_fails_closed(checkout):
    c = checkout
    c.session.retrieve.return_value = SimpleNamespace(status="complete", payment_status="paid")
    c.transactions.find_one.return_value = None
    with pytest.raises(HTTPException) as error:
        asyncio.run(c.ns["get_advertising_payment_status"]("cs_unknown", c.request))
    assert error.value.status_code == 404
    c.leads.update_one.assert_not_awaited()
