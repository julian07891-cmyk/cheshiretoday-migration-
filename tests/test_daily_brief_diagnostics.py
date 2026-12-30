"""Offline integration through the real scheduled function, repository and handler."""
import asyncio
import logging
from types import SimpleNamespace

import pytest

with pytest.MonkeyPatch.context() as _env:
    _env.setenv("MONGO_URL", "mongodb://127.0.0.1:1")
    _env.setenv("DB_NAME", "test_database")
    _env.setenv("LOCAL_DEV_NO_DB", "1")
    from backend import server
    from app import article_generation_observability as memory
    from app import daily_brief_diagnostics as diag
    from tests.test_newsletter_daily_delivery import ARTICLE, Collection, TOKEN_SERVICE, subscriber
    from tests.test_resend_delivery_evidence import FakeCollection, FakeRequest, accepted_message


MILESTONES = [
    "first_mapping_upsert_completed", "first_mapping_readback_completed",
    "first_retained_reconciliation_completed", "tenth_mapping_completed",
]


@pytest.fixture
def daily(monkeypatch, caplog):
    caplog.set_level(logging.INFO, server.logger.name)
    caplog.set_level(logging.INFO, "app.resend_delivery_evidence")
    monkeypatch.setenv("HOSTNAME", "offline")
    monkeypatch.setenv("DAILY_BRIEF_SEND_CAP", "12")
    monkeypatch.setattr(server, "newsletter_token_service_from_environment", lambda: TOKEN_SERVICE)
    messages, events = FakeCollection(), FakeCollection()
    repo = server.ResendDeliveryEvidenceRepository(messages, events)
    db = SimpleNamespace(
        subscribers=Collection([subscriber(i) for i in range(1, 13)]),
        articles=Collection([ARTICLE]), digest_log=Collection(),
        email_batch_cursors=Collection(), email_send_opportunities=Collection(),
    )
    service = SimpleNamespace(resend_enabled=True, last_provider_contacted=True,
                              resend_last_successful_chunks=1, resend_last_failed_chunks=0)
    calls = []

    def send(**kwargs):
        calls.append("send")
        service.last_accepted_recipients = [
            d.context.email for d in kwargs["prepared_deliveries"]
        ]
        service.last_resend_acceptances = [
            dict(accepted_message(i)["evidence"], provider_message_id=f"private-{i}")
            for i in range(12)
        ]
        return 12, "private-campaign"

    service.send_daily_brief = send
    monkeypatch.setattr(server, "email_service", service)
    monkeypatch.setattr(server, "db", db)
    monkeypatch.setattr(server, "_resend_delivery_evidence_repository", lambda: repo)
    return SimpleNamespace(db=db, service=service, repo=repo, calls=calls)


def markers(log):
    return [dict(pair.split("=", 1) for pair in line.split()[1:])
            for line in log.messages if line.startswith(("daily_brief_memory ", "scheduled_return_memory "))]


def test_actual_daily_path(daily, caplog):
    asyncio.run(server.send_scheduled_news_digest())
    assert daily.calls == ["send"]
    assert len(daily.repo.messages.rows) == 12
    assert len(daily.db.email_send_opportunities.updates) == len(daily.db.email_batch_cursors.updates) == 1
    rows = markers(caplog)
    phases = [r["phase"] for r in rows]
    start = phases.index("provider_returned")
    assert phases[start:] == [
        "provider_returned", "acceptance_evidence_snapshot_completed", *MILESTONES,
        "acceptance_evidence_persistence_completed", "digest_result_persistence_completed",
        "send_ledger_persistence_completed", "batch_cursor_persistence_completed",
        "completion_persistence_completed", "function_returned",
    ]
    assert not any("webhook_" in str(r) for r in rows[:start])
    for r in rows[start:]:
        assert [r["webhook_" + key] for key in
                ("opening", "starts", "completions", "in_flight", "peak")] == ["0"] * 5
        assert "private" not in str(r) and "@" not in str(r)
    for row in rows[start+2:start+6]:
        assert row["cgroup_memory_status"] != "not_sampled"
        assert "process_pid" in row and "elapsed_seconds" in row


def test_webhooks_already_running_new_failed_cancelled_and_late_exit(daily, caplog, monkeypatch):
    class Pending(FakeRequest):
        def __init__(self):
            super().__init__(b"{}", {})
            self.entered, self.release = asyncio.Event(), asyncio.Event()

        async def stream(self):
            self.entered.set()
            await self.release.wait()
            yield self._raw

    async def start():
        request = Pending()
        task = asyncio.create_task(server.receive_resend_webhook(request))
        await asyncio.wait_for(request.entered.wait(), timeout=3)
        return task, request.release

    monkeypatch.setenv("RESEND_WEBHOOK_SECRET", "synthetic")
    monkeypatch.setattr(server, "verify_resend_webhook", lambda *_: {})
    monkeypatch.setattr(server, "normalize_resend_event", lambda *_: None)
    write = daily.repo.messages.update_one
    late = []
    send = daily.service.send_daily_brief

    def submit(**kwargs):
        daily.calls.append(("opening", diag._state.window.opening))
        return send(**kwargs)

    async def overlap(*args, **kwargs):
        if not late:
            task, _ = await start()
            late.append(await start())
            task.cancel()
            with pytest.raises(asyncio.CancelledError):
                await task
            with monkeypatch.context() as mp:
                mp.delenv("RESEND_WEBHOOK_SECRET")
                with pytest.raises(server.HTTPException) as error:
                    await server.receive_resend_webhook(FakeRequest(b"", {}))
                assert error.value.status_code == 503
            release.set()
            assert (await old).status_code == 204
        return await write(*args, **kwargs)

    monkeypatch.setattr(daily.service, "send_daily_brief", submit)
    monkeypatch.setattr(daily.repo.messages, "update_one", overlap)

    async def run():
        nonlocal old, release
        old, release = await start()
        await server.send_scheduled_news_digest()
        assert diag._state.window is None
        server._observe_scheduled_callable_return(SimpleNamespace(
            code=server.EVENT_JOB_EXECUTED, job_id="daily_brief"))
        task, finish = late[0]
        finish.set()
        assert (await task).status_code == 204
        assert diag._state.in_flight == 0

    old = release = None
    asyncio.run(run())
    assert daily.calls == [("opening", 1), "send"]
    data = {r["phase"]: r for r in markers(caplog)}
    for p in ["provider_returned", "acceptance_evidence_snapshot_completed"]:
        assert data[p]["webhook_in_flight"] == data[p]["webhook_opening"] == "1"
        assert data[p]["webhook_starts"] == "0"
    for p in MILESTONES + ["acceptance_evidence_persistence_completed", "function_returned"]:
        assert [data[p]["webhook_" + k] for k in
                ("opening", "starts", "completions", "in_flight", "peak")] == ["1", "3", "3", "1", "3"]
    assert data["scheduled_callable_returned"]["webhook_in_flight"] == "1"
    assert "webhook_peak" not in data["scheduled_callable_returned"]


@pytest.mark.parametrize("failure,expected", [
    ("upsert", 0), ("readback", 1), ("reconcile", 2), ("tenth", 3),
])
def test_partial_mapping_failure_preserves_original_path(daily, caplog, monkeypatch, failure, expected):
    repo = daily.repo

    async def fail(*_args, **_kwargs):
        raise RuntimeError("private")

    if failure == "upsert":
        monkeypatch.setattr(repo.messages, "update_one", fail)
    elif failure == "readback":
        monkeypatch.setattr(repo.messages, "find_one", fail)
    else:
        async def reconcile(row):
            if failure == "reconcile" or len(repo.messages.rows) == 10:
                raise RuntimeError("private")

        monkeypatch.setattr(repo, "_correlate_retained_events", reconcile)
    asyncio.run(server.send_scheduled_news_digest())
    phases = [row["phase"] for row in markers(caplog)]
    assert [p for p in phases if p in MILESTONES] == MILESTONES[:expected]
    assert "acceptance_evidence_persistence_completed" not in phases
    assert "completion_persistence_completed" in phases
    assert len(daily.db.email_batch_cursors.updates) == 1
    assert diag._state.window is None


@pytest.mark.parametrize("cancel", [True, False])
def test_provider_failure_cleanup(daily, caplog, monkeypatch, cancel):
    def fail(**kwargs):
        if cancel:
            raise asyncio.CancelledError()
        raise RuntimeError("synthetic")

    monkeypatch.setattr(daily.service, "send_daily_brief", fail)
    if cancel:
        with pytest.raises(asyncio.CancelledError):
            asyncio.run(server.send_scheduled_news_digest())
    else:
        asyncio.run(server.send_scheduled_news_digest())
        assert daily.db.digest_log.updates[-1][1]["$set"]["status"] == "failed"
    assert not daily.db.email_batch_cursors.updates
    assert markers(caplog)[-1]["phase"] == "function_returned"
    assert diag._state.window is None


def test_cancellation_mid_mapping_and_next_run(daily, caplog, monkeypatch):
    async def cancel(_query):
        raise asyncio.CancelledError()

    async def run():
        with monkeypatch.context() as mp:
            mp.setattr(daily.repo.messages, "find_one", cancel)
            with pytest.raises(asyncio.CancelledError):
                await server.send_scheduled_news_digest()
        assert diag._state.window is None
        assert not daily.db.email_batch_cursors.updates
        assert [r["phase"] for r in markers(caplog) if r["phase"] in MILESTONES] == MILESTONES[:1]
        caplog.clear()
        await server.send_scheduled_news_digest()
        assert diag._state.window is None

    asyncio.run(run())
    rows = markers(caplog)
    assert [r["phase"] for r in rows if r["phase"] in MILESTONES] == MILESTONES
    persisted = next(r for r in rows if r["phase"] == "acceptance_evidence_persistence_completed")
    assert persisted["inserted_evidence_count"] == "11"
    assert persisted["webhook_starts"] == "0"


def test_missing_readback_invalid_row_existing_mapping_and_retained_event(daily, caplog, monkeypatch):
    repo = daily.repo
    read = repo.messages.find_one
    checked = []
    original = repo._correlate_retained_events
    applied = []
    apply_state = repo._apply_event_state
    for order, kind in [(2, "email.delivered"), (1, "email.sent")]:
        repo.events.rows.append(dict(provider="resend", provider_message_id="private-1",
                                     provider_event_id=f"secret-{order}", correlated=False,
                                     event_type=kind, occurred_at=order))

    async def ordered(event):
        await apply_state(event)
        applied.append(event["occurred_at"])

    async def find(query):
        return None if query["provider_message_id"] == "private-0" else await read(query)

    async def observe(outbound):
        await original(outbound)
        checked.append(len(repo.messages.rows))

    log = logging.getLogger("app.resend_delivery_evidence")
    emit = log.info
    at = []

    def record(message, *args, **kwargs):
        if message.startswith("daily_brief_memory "):
            at.append((len(repo.messages.rows), len(checked), repo.events.rows[0]["correlated"]))
        emit(message, *args, **kwargs)

    monkeypatch.setattr(log, "info", record)
    monkeypatch.setattr(repo.messages, "find_one", find)
    monkeypatch.setattr(repo, "_apply_event_state", ordered)
    monkeypatch.setattr(repo, "_correlate_retained_events", observe)
    send = daily.service.send_daily_brief

    def submit(**kwargs):
        result = send(**kwargs)
        daily.service.last_resend_acceptances.insert(0, {})
        return result

    monkeypatch.setattr(daily.service, "send_daily_brief", submit)
    asyncio.run(server.send_scheduled_news_digest())
    assert at == [(1, 0, False), (1, 0, False), (2, 1, True), (11, 10, True)]
    assert len(checked) == 11
    assert applied == [1, 2]
    assert all(event["correlated"] for event in repo.events.rows)
    assert repo.messages.rows[1]["delivery_state"] == "delivered"


def test_manual_weekly_and_other_tasks_do_not_inherit_window(daily, caplog):
    async def run():
        window = diag.open_window(1.0)
        try:
            assert window is not None
            assert diag.open_window(2.0) is None
            row = dict(accepted_message()["evidence"], provider_message_id="synthetic")
            for kind in ["WeeklyRoundup", "manual", None]:
                await daily.repo.save_acceptances([row],
                                                  run_fields={"digest_time": kind})
            await asyncio.create_task(daily.repo.save_acceptances(
                [row], run_fields={"digest_time": "DailyBrief"}))
            memory.log_weekly_roundup_memory(server.logger, "provider_returned", 1.0)
            for job in ("weekly_roundup_batch_1", "morning_article_generation"):
                memory.log_scheduled_callable_return_memory(server.logger, job)
        finally:
            diag.close_window(window)

    asyncio.run(run())
    assert not any("webhook_" in line or "daily_brief_memory" in line for line in caplog.messages)
    assert len(daily.repo.messages.rows) == 1


def test_fail_open_mapping_logger_and_sampler(daily, monkeypatch, caplog):
    def fail(*_args, **_kwargs):
        raise RuntimeError("sensitive")

    monkeypatch.setattr(memory, "_sample_self_cgroup_memory", fail)
    monkeypatch.setattr(logging.getLogger("app.resend_delivery_evidence"), "info", fail)
    asyncio.run(server.send_scheduled_news_digest())
    assert len(daily.repo.messages.rows) == 12
    assert daily.calls == ["send"]
    assert len(daily.db.email_batch_cursors.updates) == 1
    assert markers(caplog)[-1]["phase"] == "function_returned"
    assert "sensitive" not in caplog.text
    assert diag._state.window is None


@pytest.mark.parametrize("used,limit,expected", [(12, 32, "20"), (33, 32, "0"), (True, 32, None)])
def test_mapping_fields_are_bounded(monkeypatch, caplog, used, limit, expected):
    caplog.set_level(logging.INFO, server.logger.name)
    monkeypatch.setattr(memory, "_sample_self_cgroup_memory", lambda: {
        "cgroup_memory_status": "self_v2_finite", "cgroup_memory_current_bytes": used,
        "cgroup_memory_limit_bytes": limit, "private": "never",
    })
    monkeypatch.setattr(memory, "_sample_linux_status_memory", lambda: {
        "current_rss_mb": 3.0, "rss_anon_mb": 2.0, "rss_file_mb": 1.0,
    })
    monkeypatch.setattr(memory, "_sample_python_heap_diagnostics", lambda: {
        "python_heap_current_mb": 1.0, "python_heap_peak_mb": 8.0,
        "tracemalloc_memory_bytes": 10, "python_allocated_blocks": 16,
        "gc_gen0_count": 4, "gc_gen1_count": 2, "gc_gen2_count": 1,
    })
    for phase in MILESTONES:
        memory.log_daily_brief_memory(server.logger, phase, 1.0, {"webhook_starts": 99})
    assert len(markers(caplog)) == 4
    for row in markers(caplog):
        assert row.get("cgroup_memory_headroom_bytes") == expected
        assert "private" not in row and "webhook_starts" not in row
        assert row["python_heap_peak_mb"] == "8.0"
        assert {"current_rss_mb", "rss_anon_mb", "rss_file_mb", "python_heap_current_mb",
                "tracemalloc_memory_bytes", "python_allocated_blocks",
                "gc_gen0_count", "gc_gen1_count", "gc_gen2_count"} <= set(row)


@pytest.mark.parametrize("hook", ["open_window", "mapping_origin", "close_window"])
def test_diagnostic_failures_do_not_change_operations(hook, daily, monkeypatch):
    def fault(*args):
        raise RuntimeError("synthetic observer failure")

    monkeypatch.setattr(diag, hook, fault)
    asyncio.run(server.send_scheduled_news_digest())
    assert daily.calls == ["send"]
    assert len(daily.repo.messages.rows) == 12
    assert len(daily.db.email_batch_cursors.updates) == 1
    assert diag._state.window is None


def test_competing_owner_and_cross_window_exit():
    async def other():
        assert diag.open_window(2.0) is None
        assert diag.mapping_origin() is None
        diag.close_window(None)
        fields = []
        diag.append_counts(fields)
        assert fields == []

    async def run():
        first = diag.open_window(1.0)
        diag.handler_started()
        try:
            await asyncio.create_task(other())
            assert first.starts == 1 and diag.mapping_origin() == 1.0
            diag.close_window(first)
            second = diag.open_window(2.0)
            diag.close_window(first)
            assert second.opening == second.peak == 1
        finally:
            diag.handler_exited()
        assert second.completions == 1 and second.starts == 0
        assert first.completions == 0
        diag.close_window(second)
        assert diag._state.window is None and diag._state.in_flight == 0

    asyncio.run(run())


def test_failed_cleanup_cannot_swallow_cancellation(daily, monkeypatch):
    def fail_close(w):
        raise RuntimeError("synthetic cleanup issue")

    def cancel(**kwargs):
        raise asyncio.CancelledError()

    monkeypatch.setattr(diag, "close_window", fail_close)
    monkeypatch.setattr(daily.service, "send_daily_brief", cancel)
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(server.send_scheduled_news_digest())
    assert diag._state.window is None


@pytest.mark.parametrize("hook", ["handler_started", "handler_exited"])
def test_handler_diagnostic_failure_cannot_block_response(hook, monkeypatch):
    original = getattr(diag, hook)

    def fail():
        if hook == "handler_exited":
            original()
        raise RuntimeError("diagnostics unavailable")

    monkeypatch.setattr(diag, hook, fail)
    monkeypatch.setenv("RESEND_WEBHOOK_SECRET", "synthetic")
    monkeypatch.setattr(server, "verify_resend_webhook", lambda *_: {})
    monkeypatch.setattr(server, "normalize_resend_event", lambda *_: None)
    assert asyncio.run(server.receive_resend_webhook(FakeRequest(b"{}", {}))).status_code == 204
    assert diag._state.in_flight == 0
