import asyncio
import copy
import html
import os
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException
from starlette.requests import Request

os.environ.setdefault("MONGO_URL", "mongodb://localhost:27017")
os.environ.setdefault("DB_NAME", "cheshire_test")
os.environ.setdefault("LOCAL_DEV_NO_DB", "1")
os.environ.setdefault("STRIPE_API_KEY", "sk_test_dummy")

from backend import server


SLUG = "best-self-storage-services-uk-home-business"
CANONICAL = f"https://cheshiretoday.co.uk/guides/{SLUG}"
IMAGE_METADATA = {
    "og:image": "https://cheshiretoday.co.uk/social-share.jpg",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:type": "image/jpeg",
}


def guide_request(user_agent):
    return Request({
        "type": "http",
        "method": "GET",
        "path": f"/guides/{SLUG}",
        "headers": [(b"user-agent", user_agent.encode())],
        "query_string": b"",
    })


def install_guide(monkeypatch, *, thin=False):
    document = {
        "slug": SLUG,
        "title": 'Storage & space for "Cheshire"',
        "category": "Home & Business",
        "status": "live" if thin else "published",
        "updatedAt": "2026-11-27T10:00:00Z",
        "sections": [{
            "type": "tool",
            "name": "Safestore",
            "rating": 4.5,
            "content": "Practical storage for homes & businesses. " * (1 if thin else 24),
            "affiliate_link": "https://example.test/affiliate?merchant=storage&campaign=guide",
        }],
    }
    find_one = AsyncMock(return_value=document)
    monkeypatch.setattr(server, "db", SimpleNamespace(
        authority_pages=SimpleNamespace(find_one=find_one),
    ))
    return document, find_one


@pytest.mark.parametrize("user_agent", [
    "facebookexternalhit/1.1",
    "Facebot",
    "Mozilla/5.0 (compatible; Googlebot/2.1)",
])
def test_public_guide_crawler_has_complete_image_metadata(monkeypatch, user_agent):
    document, find_one = install_guide(monkeypatch)
    original = copy.deepcopy(document)

    response = asyncio.run(server.serve_guide_for_production(SLUG, guide_request(user_agent)))
    body = response.body.decode("utf-8")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "public, max-age=3600"
    for name, value in IMAGE_METADATA.items():
        assert body.count(f'<meta property="{name}" content="{value}">') == 1
    escaped_title = html.escape(document["title"])
    section = document["sections"][0]
    description = " ".join([
        section["name"], f'Rating: {section["rating"]}', section["content"].strip(),
    ])[:180]
    assert f"<title>{escaped_title}</title>" in body
    assert f'<meta property="og:title" content="{escaped_title}">' in body
    assert f'<meta name="description" content="{html.escape(description)}">' in body
    assert f'<meta property="og:description" content="{html.escape(description)}">' in body
    assert f'<link rel="canonical" href="{CANONICAL}">' in body
    assert f'<meta property="og:url" content="{CANONICAL}">' in body
    assert '<meta name="robots" content="index, follow, max-image-preview:large">' in body
    assert f'<p>{html.escape(section["content"].strip())}</p>' in body
    assert (
        f'<a href="{html.escape(section["affiliate_link"])}" '
        'rel="nofollow sponsored noopener" target="_blank">Safestore</a>'
    ) in body
    find_one.assert_awaited_once_with({"slug": SLUG, "status": {"$in": ["published", "live"]}})
    assert document == original


def test_thin_live_guide_keeps_noindex_with_social_image(monkeypatch):
    install_guide(monkeypatch, thin=True)

    response = asyncio.run(server.serve_guide_for_production(SLUG, guide_request("facebookexternalhit/1.1")))
    body = response.body.decode("utf-8")

    assert response.status_code == 200
    assert '<meta name="robots" content="noindex, follow, max-image-preview:large">' in body
    for name, value in IMAGE_METADATA.items():
        assert body.count(f'<meta property="{name}" content="{value}">') == 1


def test_unavailable_guide_still_returns_not_found(monkeypatch):
    find_one = AsyncMock(return_value=None)
    monkeypatch.setattr(server, "db", SimpleNamespace(
        authority_pages=SimpleNamespace(find_one=find_one),
    ))

    with pytest.raises(HTTPException) as error:
        asyncio.run(server.serve_guide_for_production(SLUG, guide_request("facebookexternalhit/1.1")))

    assert error.value.status_code == 404
    find_one.assert_awaited_once_with({"slug": SLUG, "status": {"$in": ["published", "live"]}})


def test_article_keeps_its_own_social_image(monkeypatch):
    image = "https://images.example.test/article-specific.jpg"
    article = {
        "_id": "6a619fe3d25f3963602b219a",
        "id": "article-preview-control",
        "title": "Cheshire article preview",
        "summary": "An existing article retains its own photograph in social previews.",
        "content": "Existing article body.",
        "image": image,
    }
    lookup = AsyncMock(return_value=(article, False))
    monkeypatch.setattr(server, "_find_article_with_archive_provenance", lookup)

    response = asyncio.run(server.serve_article_html(article["id"]))
    body = response.body.decode("utf-8")

    assert response.status_code == 200
    assert f'<meta property="og:image" content="{image}">' in body
    assert f'<meta name="twitter:image" content="{image}">' in body
    assert f'<meta property="og:image" content="{IMAGE_METADATA["og:image"]}">' not in body
    lookup.assert_awaited_once_with(article["id"])
