import asyncio
import builtins
import io
import os
import gc
import weakref
from types import SimpleNamespace

import pytest

os.environ["MONGO_URL"] = "mongodb://localhost:27017"
os.environ["DB_NAME"] = "test_database"
os.environ["LOCAL_DEV_NO_DB"] = "1"

from backend import server
from backend.app import article_generation_observability as observability


@pytest.fixture(autouse=True)
def isolate_legacy_marker_environment(request, monkeypatch):
    """Keep original exact-field assertions deterministic; new tests exercise
    real availability formatting/collectors explicitly rather than host procfs.
    """
    if request.node.name.startswith("test_enhancement_"):
        return
    monkeypatch.setattr(observability, "_sample_process_identity", lambda: {})
    monkeypatch.setattr(observability, "_sample_self_cgroup_memory", lambda: {})
    monkeypatch.setattr(observability, "_MEMORY_STATUS_VALUES", {})

    def current_only():
        value = observability._sample_current_rss_mb()
        return {"current_rss_mb": value} if value is not None else {}

    monkeypatch.setattr(observability, "_sample_linux_status_memory", current_only)


class RecordingLogger:
    def __init__(self, fail=False):
        self.messages = []
        self.fail = fail

    def info(self, message):
        if self.fail:
            raise RuntimeError("logger unavailable")
        self.messages.append(message)


def test_normal_phase_log_contains_only_approved_numeric_fields(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 15.5)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 438.7)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: None)

    observability.log_article_generation_memory(
        logger,
        "all_feed_fetch_completed",
        2.5,
        {
            "candidate_count": 742,
            "title": "private title",
            "source_url": "https://private.invalid/story",
            "image_url": "https://private.invalid/image.jpg",
            "content": "private article body",
            "credential": "private credential-like value",
            "database_record": {"email": "private@example.invalid"},
            "document_count": "not-an-integer",
            "active_record_count": True,
        },
    )

    assert logger.messages == [
        "article_generation_memory phase=all_feed_fetch_completed "
        "elapsed_seconds=13.00 rss_mb=438.7 candidate_count=742"
    ]


def test_memory_sampling_failure_is_non_fatal(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 3.0)

    def fail_sample():
        raise RuntimeError("sample failed")

    monkeypatch.setattr(observability, "_sample_process_rss_mb", fail_sample)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: None)
    observability.log_article_generation_memory(logger, "job_started", 1.0)

    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=2.00"
    ]


def test_logging_failure_is_non_fatal(monkeypatch):
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 1.0)
    observability.log_article_generation_memory(
        RecordingLogger(fail=True),
        "job_started",
        0.0,
    )


def test_unapproved_phase_and_text_metadata_are_not_emitted(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 1.0)

    observability.log_article_generation_memory(
        logger,
        "article_title",
        0.0,
        {"candidate_count": 1},
    )

    assert logger.messages == []


def test_ru_maxrss_platform_units_are_deterministic():
    assert observability._ru_maxrss_to_mb(512 * 1024, "linux") == 512
    assert observability._ru_maxrss_to_mb(512 * 1024 * 1024, "darwin") == 512


def test_current_rss_linux_vmrss_is_converted_from_kb(monkeypatch):
    monkeypatch.setattr(
        builtins,
        "open",
        lambda *_args, **_kwargs: io.StringIO(
            "Name:\tpython\nVmRSS:\t204800 kB\nThreads:\t1\n"
        ),
    )

    assert observability._sample_current_rss_mb() == 200.0


@pytest.mark.parametrize(
    "vmrss_line",
    [
        "VmRSS: 204800 kB\n",
        "VmRSS:\t  204800    kB  \n",
        "  VmRSS : 204800 kB\n",
    ],
)
def test_current_rss_accepts_proc_whitespace_variation(monkeypatch, vmrss_line):
    monkeypatch.setattr(
        builtins,
        "open",
        lambda *_args, **_kwargs: io.StringIO(vmrss_line),
    )

    assert observability._sample_current_rss_mb() == 200.0


@pytest.mark.parametrize(
    "status_text",
    [
        "Name:\tpython\nThreads:\t1\n",
        "VmRSS: not-a-number kB\n",
        "VmRSS: 204800 MB\n",
        "VmRSS: -1 kB\n",
    ],
)
def test_current_rss_malformed_or_missing_value_is_safe(monkeypatch, status_text):
    monkeypatch.setattr(
        builtins,
        "open",
        lambda *_args, **_kwargs: io.StringIO(status_text),
    )

    assert observability._sample_current_rss_mb() is None


@pytest.mark.parametrize("error", [OSError("unavailable"), RuntimeError("unexpected")])
def test_current_rss_open_failure_is_safe(monkeypatch, error):
    def fail_open(*_args, **_kwargs):
        raise error

    monkeypatch.setattr(builtins, "open", fail_open)

    assert observability._sample_current_rss_mb() is None


def test_phase_log_contains_peak_and_current_rss(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 5.0)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 455.4)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: 360.2)

    observability.log_article_generation_memory(logger, "job_started", 2.0)

    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=3.00 "
        "rss_mb=455.4 current_rss_mb=360.2"
    ]


def test_python_heap_diagnostics_are_fixed_numeric_fields(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 5.0)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: None)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: None)
    monkeypatch.setattr(
        observability,
        "_sample_python_heap_diagnostics",
        lambda: {
            "python_heap_current_mb": 12.25,
            "python_heap_peak_mb": 18.75,
            "python_allocated_blocks": 12345,
            "gc_gen0_count": 10,
            "gc_gen1_count": 2,
            "gc_gen2_count": 1,
            "not_approved": 999,
        },
    )

    observability.log_article_generation_memory(logger, "job_started", 2.0)

    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=3.00 "
        "python_heap_current_mb=12.2 python_heap_peak_mb=18.8 "
        "python_allocated_blocks=12345 gc_gen0_count=10 gc_gen1_count=2 "
        "gc_gen2_count=1"
    ]


def test_weekly_memory_checkpoint_is_bounded_and_privacy_safe(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 8.0)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 300.0)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: 250.0)
    monkeypatch.setattr(
        observability,
        "_sample_python_heap_diagnostics",
        lambda: {"python_heap_current_mb": 12.0, "python_heap_peak_mb": 18.0},
    )

    observability.log_weekly_roundup_memory(
        logger,
        "recipient_selection_completed",
        3.0,
        {
            "priority_count": 2,
            "engaged_count": 3,
            "selected_count": 5,
            "email": "private@example.invalid",
            "message_body": "private body",
            "provider_payload": {"secret": True},
        },
    )

    assert logger.messages == [
        "weekly_roundup_memory phase=recipient_selection_completed "
        "elapsed_seconds=5.00 rss_mb=300.0 current_rss_mb=250.0 "
        "python_heap_current_mb=12.0 python_heap_peak_mb=18.0 "
        "priority_count=2 engaged_count=3 selected_count=5"
    ]


def test_weekly_memory_checkpoint_failure_is_non_fatal(monkeypatch):
    monkeypatch.setattr(
        observability,
        "_sample_process_rss_mb",
        lambda: (_ for _ in ()).throw(RuntimeError("sample unavailable")),
    )

    observability.log_weekly_roundup_memory(
        RecordingLogger(fail=True),
        "function_returned",
        1.0,
    )


def test_daily_brief_memory_checkpoint_is_bounded_privacy_safe_and_cumulative(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 15.0)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 321.5)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: 300.25)
    monkeypatch.setattr(
        observability,
        "_sample_python_heap_diagnostics",
        lambda: {
            "python_heap_current_mb": 12.5,
            "python_heap_peak_mb": 681.8,
        },
    )

    observability.log_daily_brief_memory(
        logger,
        "recipient_selection_completed",
        10.0,
        {
            "subscriber_count": 15000,
            "priority_count": 12,
            "rotating_count": 988,
            "selected_count": 1000,
            "email": "private@example.invalid",
            "article_body": "private article body",
            "provider_payload": "private payload",
        },
    )

    message = logger.messages[0]
    assert message.startswith(
        "daily_brief_memory phase=recipient_selection_completed elapsed_seconds=5.00"
    )
    assert "rss_mb=321.5" in message
    assert "current_rss_mb=300.2" in message
    assert "python_heap_current_mb=12.5" in message
    assert "python_heap_peak_mb=681.8" in message
    assert "subscriber_count=15000" in message
    assert "priority_count=12" in message
    assert "rotating_count=988" in message
    assert "selected_count=1000" in message
    assert "cumulative" in observability.log_daily_brief_memory.__doc__.lower()
    assert "private" not in message
    assert "email=" not in message
    assert "article_body=" not in message
    assert "provider_payload=" not in message

    observability.log_daily_brief_memory(
        logger,
        "acceptance_evidence_persistence_completed",
        10.0,
        {
            "attempted_evidence_count": 1000,
            "inserted_evidence_count": 999,
            "recipient_id": "private-recipient-id",
            "provider_message_id": "private-provider-message-id",
            "url": "https://example.invalid/private?token=secret",
            "exception": "private exception text",
        },
    )
    persistence_message = logger.messages[1]
    assert "attempted_evidence_count=1000" in persistence_message
    assert "inserted_evidence_count=999" in persistence_message
    assert "private" not in persistence_message
    assert "recipient_id=" not in persistence_message
    assert "provider_message_id=" not in persistence_message
    assert "url=" not in persistence_message
    assert "exception=" not in persistence_message


def test_daily_brief_memory_checkpoint_failure_is_non_fatal(monkeypatch):
    monkeypatch.setattr(
        observability,
        "_sample_process_rss_mb",
        lambda: (_ for _ in ()).throw(OSError("missing proc")),
    )
    monkeypatch.setattr(
        observability,
        "_sample_python_heap_diagnostics",
        lambda: (_ for _ in ()).throw(RuntimeError("tracemalloc unavailable")),
    )

    observability.log_daily_brief_memory(
        RecordingLogger(fail=True), "function_returned", 1.0
    )


def test_nub_pipeline_counters_are_fixed_and_ignore_unapproved_values():
    counters = observability.NubPipelineCounters()
    counters.increment("inventory_discovered")
    counters.increment("rejected_pre_rewrite", "crime")
    counters.increment("rejected_pre_rewrite", "private_title")
    counters.increment("not_approved")

    snapshot = counters.snapshot()

    assert snapshot["inventory_discovered"] == 1
    assert snapshot["rejected_pre_rewrite"] == 2
    assert snapshot["rejected_crime"] == 1
    assert "rejected_private_title" not in snapshot
    assert "not_approved" not in snapshot


def test_prepare_starts_tracemalloc_once_with_minimum_depth(monkeypatch):
    starts = []
    tracing = {"active": False}

    monkeypatch.setattr(
        observability.tracemalloc,
        "is_tracing",
        lambda: tracing["active"],
    )

    def start(depth):
        starts.append(depth)
        tracing["active"] = True

    monkeypatch.setattr(observability.tracemalloc, "start", start)
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", False)

    observability.prepare_article_generation_memory_observability()
    observability.prepare_article_generation_memory_observability()

    assert starts == [1]
    assert observability._python_heap_diagnostics_enabled is True


def test_prepare_respects_preexisting_tracemalloc(monkeypatch):
    monkeypatch.setattr(observability.tracemalloc, "is_tracing", lambda: True)
    monkeypatch.setattr(
        observability.tracemalloc,
        "start",
        lambda _depth: pytest.fail("must not restart existing tracing"),
    )
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", False)

    observability.prepare_article_generation_memory_observability()

    assert observability._python_heap_diagnostics_enabled is True


def test_prepare_failure_is_non_fatal(monkeypatch):
    monkeypatch.setattr(
        observability.tracemalloc,
        "is_tracing",
        lambda: (_ for _ in ()).throw(RuntimeError("unavailable")),
    )
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", True)

    observability.prepare_article_generation_memory_observability()

    assert observability._python_heap_diagnostics_enabled is False


def test_python_heap_sampler_reads_bounded_runtime_counters(monkeypatch):
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", True)
    monkeypatch.setattr(observability.tracemalloc, "is_tracing", lambda: True)
    monkeypatch.setattr(observability.tracemalloc, "get_tracemalloc_memory", lambda: 1234)
    monkeypatch.setattr(
        observability.tracemalloc,
        "get_traced_memory",
        lambda: (2 * 1024 * 1024, 3 * 1024 * 1024),
    )
    monkeypatch.setattr(observability.sys, "getallocatedblocks", lambda: 4321)
    monkeypatch.setattr(observability.gc, "get_count", lambda: (7, 8, 9))

    assert observability._sample_python_heap_diagnostics() == {
        "python_heap_current_mb": 2.0,
        "python_heap_peak_mb": 3.0,
        "python_allocated_blocks": 4321,
        "gc_gen0_count": 7,
        "gc_gen1_count": 8,
        "gc_gen2_count": 9,
        "tracemalloc_memory_bytes": 1234,
        "python_tracing_status": "active",
        "tracemalloc_memory_status": "available",
    }


def test_python_diagnostic_sampling_failure_keeps_article_marker(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 3.0)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: None)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: None)
    monkeypatch.setattr(
        observability,
        "_sample_python_heap_diagnostics",
        lambda: (_ for _ in ()).throw(RuntimeError("unavailable")),
    )

    observability.log_article_generation_memory(logger, "job_started", 1.0)

    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=2.00"
    ]


def test_current_rss_failure_keeps_peak_rss_log(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability.time, "monotonic", lambda: 5.0)
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 455.4)

    def fail_current_sample():
        raise RuntimeError("current RSS unavailable")

    monkeypatch.setattr(observability, "_sample_current_rss_mb", fail_current_sample)

    observability.log_article_generation_memory(logger, "job_started", 2.0)

    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=3.00 "
        "rss_mb=455.4"
    ]


def test_unsupported_platform_omits_rss_and_keeps_phase_log(monkeypatch):
    logger = RecordingLogger()
    fake_resource = SimpleNamespace(
        RUSAGE_SELF=0,
        getrusage=lambda _who: SimpleNamespace(ru_maxrss=512 * 1024),
    )
    monkeypatch.setattr(observability, "resource", fake_resource)
    monkeypatch.setattr(observability.sys, "platform", "unsupported")
    monkeypatch.setattr(observability.time, "monotonic", lambda: 4.0)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: None)

    observability.log_article_generation_memory(logger, "job_started", 1.0)

    assert observability._sample_process_rss_mb() is None
    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=3.00"
    ]


def test_missing_resource_module_omits_rss_and_keeps_phase_log(monkeypatch):
    logger = RecordingLogger()
    monkeypatch.setattr(observability, "resource", None)
    monkeypatch.setattr(observability.sys, "platform", "linux")
    monkeypatch.setattr(observability.time, "monotonic", lambda: 6.0)
    monkeypatch.setattr(observability, "_sample_current_rss_mb", lambda: None)

    observability.log_article_generation_memory(logger, "job_started", 2.0)

    assert observability._sample_process_rss_mb() is None
    assert logger.messages == [
        "article_generation_memory phase=job_started elapsed_seconds=4.00"
    ]


def test_synthetic_all_feed_phase_can_report_higher_sample_without_io(monkeypatch):
    logger = RecordingLogger()
    samples = iter([120.0, 440.0])
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: next(samples))
    monkeypatch.setattr(observability.time, "monotonic", lambda: 5.0)

    observability.log_article_generation_memory(logger, "job_started", 0.0)
    observability.log_article_generation_memory(
        logger,
        "all_feed_fetch_completed",
        0.0,
        {"candidate_count": 5000},
    )

    assert "rss_mb=120.0" in logger.messages[0]
    assert "rss_mb=440.0" in logger.messages[1]
    assert "candidate_count=5000" in logger.messages[1]


def test_hybrid_import_reaches_instrumented_phase_markers_in_order(monkeypatch):
    phases = []

    class Cursor:
        async def to_list(self, _length):
            return []

    class Collection:
        def find(self, *_args, **_kwargs):
            return Cursor()

    class NewsFeed:
        async def fetch_all_feeds(self):
            return []

        async def fetch_local_feeds_only(self):
            return []

        async def fetch_local_news(self):
            return []

    async def fake_cap_visible_articles(keep):
        assert keep == 100

    monkeypatch.setattr(
        server,
        "db",
        SimpleNamespace(articles=Collection(), archived_articles=Collection()),
    )
    monkeypatch.setattr(server, "news_feed_service", NewsFeed())
    monkeypatch.setattr(server, "cap_visible_articles", fake_cap_visible_articles)
    monkeypatch.setattr(
        server,
        "log_article_generation_memory",
        lambda _logger, phase, _started_at, counts=None: phases.append(phase),
    )

    asyncio.run(
        server._import_hybrid_news_internal(
            server.HybridNewsRequest(
                cheshire_articles=0,
                uk_articles=1,
                business_articles=0,
                tech_articles=0,
                use_perplexity=False,
            ),
            memory_started_at=1.0,
        )
    )

    assert phases == [
        "existing_record_index_completed",
        "all_feed_fetch_completed",
        "uk_finance_processing_completed",
        "local_feed_fetch_completed",
        "local_processing_completed",
        "business_tech_processing_completed",
        "visible_pool_cap_completed",
    ]


def test_hybrid_import_releases_existing_record_projection_lists_before_feed_fetch(monkeypatch):
    projected_refs = []
    release_observations = []

    class ProjectedRecord(dict):
        pass

    class Cursor:
        async def to_list(self, _length):
            record = ProjectedRecord(
                {
                    "title": "Mortgage rates fall for UK households",
                    "source_url": "https://example.invalid/existing",
                    "image": "https://example.invalid/image.jpg",
                }
            )
            projected_refs.append(weakref.ref(record))
            return [record]

    class Collection:
        def find(self, *_args, **_kwargs):
            return Cursor()

        async def insert_one(self, _article):
            pytest.fail("released projections must leave the scalar duplicate index valid")

    class NewsFeed:
        async def fetch_all_feeds(self):
            gc.collect()
            release_observations.append(
                all(reference() is None for reference in projected_refs)
            )
            return [
                {
                    "title": "Mortgage rates fall for UK households",
                    "source_url": "https://example.invalid/new-copy",
                    "image": "https://example.invalid/new-image.jpg",
                    "category": "Finance",
                    "content": "Mortgage and interest rate news for UK households.",
                    "summary": "Mortgage and interest rate news for UK households.",
                    "source": "Example News",
                }
            ]

        async def fetch_local_feeds_only(self):
            return []

        async def fetch_local_news(self):
            return []

    async def fake_cap_visible_articles(keep):
        assert keep == 100

    monkeypatch.setattr(
        server,
        "db",
        SimpleNamespace(articles=Collection(), archived_articles=Collection()),
    )
    monkeypatch.setattr(server, "news_feed_service", NewsFeed())
    monkeypatch.setattr(server, "cap_visible_articles", fake_cap_visible_articles)

    asyncio.run(
        server._import_hybrid_news_internal(
            server.HybridNewsRequest(
                cheshire_articles=0,
                uk_articles=1,
                business_articles=0,
                tech_articles=0,
                use_perplexity=False,
            )
        )
    )

    assert release_observations == [True]


def test_hybrid_import_releases_projection_lists_before_shadow_pool_load(monkeypatch):
    projected_refs = []
    shadow_release_observations = []

    class ProjectedRecord(dict):
        pass

    class Cursor:
        async def to_list(self, _length):
            record = ProjectedRecord(
                {
                    "title": "Mortgage rates fall for UK households",
                    "source_url": "https://example.invalid/existing",
                    "image": "https://example.invalid/image.jpg",
                }
            )
            projected_refs.append(weakref.ref(record))
            return [record]

    class Collection:
        def find(self, *_args, **_kwargs):
            return Cursor()

        async def insert_one(self, _article):
            pytest.fail("scalar duplicate indexes must remain valid after release")

    class NewsFeed:
        async def fetch_all_feeds(self):
            return [
                {
                    "title": "Mortgage rates fall for UK households",
                    "source_url": "https://example.invalid/new-copy",
                    "image": "https://example.invalid/new-image.jpg",
                    "category": "Finance",
                    "content": "Mortgage and interest rate news for UK households.",
                    "summary": "Mortgage and interest rate news for UK households.",
                    "source": "Example News",
                }
            ]

        async def fetch_local_feeds_only(self):
            return []

        async def fetch_local_news(self):
            return []

    async def fake_load_shadow_evaluator():
        gc.collect()
        shadow_release_observations.append(
            all(reference() is None for reference in projected_refs)
        )
        return None

    async def fake_cap_visible_articles(keep):
        assert keep == 100

    monkeypatch.setattr(
        server,
        "db",
        SimpleNamespace(articles=Collection(), archived_articles=Collection()),
    )
    monkeypatch.setattr(server, "news_feed_service", NewsFeed())
    monkeypatch.setattr(
        server,
        "_load_editorial_similarity_shadow_evaluator",
        fake_load_shadow_evaluator,
    )
    monkeypatch.setattr(server, "cap_visible_articles", fake_cap_visible_articles)

    asyncio.run(
        server._import_hybrid_news_internal(
            server.HybridNewsRequest(
                cheshire_articles=0,
                uk_articles=1,
                business_articles=0,
                tech_articles=0,
                use_perplexity=False,
            ),
            enable_editorial_similarity_shadow=True,
        )
    )

    assert shadow_release_observations == [True]


def test_duplicate_cleanup_reaches_both_read_markers_in_order(monkeypatch):
    phases = []

    class Cursor:
        async def to_list(self, _length):
            return []

        def batch_size(self, value):
            assert value == 250
            return self

        def __aiter__(self):
            return self

        async def __anext__(self):
            raise StopAsyncIteration

    class Articles:
        def find(self, *_args, **_kwargs):
            return Cursor()

        async def count_documents(self, _query):
            return 0

    monkeypatch.setattr(server, "db", SimpleNamespace(articles=Articles()))
    monkeypatch.setattr(
        server,
        "log_article_generation_memory",
        lambda _logger, phase, _started_at, counts=None: phases.append(phase),
    )

    asyncio.run(server._remove_duplicates_internal(memory_started_at=1.0))

    assert phases == [
        "duplicate_cleanup_first_read_completed",
        "duplicate_cleanup_first_stage2_completed",
        "duplicate_cleanup_second_read_completed",
    ]


def test_scheduled_workflow_reaches_all_phase_markers_in_order(monkeypatch):
    phases = []

    class Locks:
        async def update_one(self, *_args, **_kwargs):
            return None

        async def find_one_and_update(self, *_args, **_kwargs):
            return {"locked": True}

        async def delete_one(self, *_args, **_kwargs):
            return None

    def record(_logger, phase, _started_at, counts=None):
        phases.append(phase)

    async def fake_generate(
        _request,
        memory_started_at=None,
        enable_editorial_similarity_shadow=False,
    ):
        assert memory_started_at is not None
        assert enable_editorial_similarity_shadow is True
        for phase in (
            "existing_record_index_completed",
            "all_feed_fetch_completed",
            "uk_finance_processing_completed",
            "local_feed_fetch_completed",
            "local_processing_completed",
            "business_tech_processing_completed",
            "visible_pool_cap_completed",
        ):
            record(None, phase, memory_started_at)

    async def fake_cleanup(memory_started_at=None):
        assert memory_started_at is not None
        record(None, "duplicate_cleanup_first_read_completed", memory_started_at)
        record(None, "duplicate_cleanup_first_stage2_completed", memory_started_at)
        record(None, "duplicate_cleanup_second_read_completed", memory_started_at)
        return {"total_removed": 0}

    monkeypatch.setattr(server, "db", SimpleNamespace(scheduler_locks=Locks()))
    monkeypatch.setattr(server, "log_article_generation_memory", record)
    monkeypatch.setattr(
        server,
        "prepare_article_generation_memory_observability",
        lambda: None,
    )
    monkeypatch.setattr(server, "_generate_articles_internal", fake_generate)
    monkeypatch.setattr(server, "_remove_duplicates_internal", fake_cleanup)

    asyncio.run(server.daily_article_generation(count=12))

    assert phases == [
        "job_started",
        "lock_acquired",
        "existing_record_index_completed",
        "all_feed_fetch_completed",
        "uk_finance_processing_completed",
        "local_feed_fetch_completed",
        "local_processing_completed",
        "business_tech_processing_completed",
        "visible_pool_cap_completed",
        "article_import_returned",
        "duplicate_cleanup_first_read_completed",
        "duplicate_cleanup_first_stage2_completed",
        "duplicate_cleanup_second_read_completed",
        "duplicate_cleanup_returned",
        "job_completed",
    ]


def test_required_phase_inventory_is_exact():
    assert observability.APPROVED_PHASES == {
        "job_started",
        "lock_acquired",
        "existing_record_index_completed",
        "all_feed_fetch_completed",
        "uk_finance_processing_completed",
        "local_feed_fetch_completed",
        "local_processing_completed",
        "business_tech_processing_completed",
        "visible_pool_cap_completed",
        "article_import_returned",
        "duplicate_cleanup_first_read_completed",
        "duplicate_cleanup_first_stage2_completed",
        "duplicate_cleanup_second_read_completed",
        "duplicate_cleanup_returned",
        "job_completed",
    }


def test_scope_return_markers_follow_completed_helpers(monkeypatch):
    events = []

    class Locks:
        async def update_one(self, *_args, **_kwargs):
            return None

        async def find_one_and_update(self, *_args, **_kwargs):
            return {"locked": True}

        async def delete_one(self, *_args, **_kwargs):
            return None

    async def fake_generate(*_args, **_kwargs):
        events.append("import_helper_returning")

    async def fake_cleanup(*_args, **_kwargs):
        events.append("cleanup_helper_returning")
        return {"total_removed": 0}

    def record(_logger, phase, _started_at, counts=None):
        if phase in {"article_import_returned", "duplicate_cleanup_returned"}:
            events.append(phase)

    monkeypatch.setattr(server, "db", SimpleNamespace(scheduler_locks=Locks()))
    monkeypatch.setattr(server, "log_article_generation_memory", record)
    monkeypatch.setattr(
        server,
        "prepare_article_generation_memory_observability",
        lambda: None,
    )
    monkeypatch.setattr(server, "_generate_articles_internal", fake_generate)
    monkeypatch.setattr(server, "_remove_duplicates_internal", fake_cleanup)

    asyncio.run(server.daily_article_generation(count=12))

    assert events == [
        "import_helper_returning",
        "article_import_returned",
        "cleanup_helper_returning",
        "duplicate_cleanup_returned",
    ]


def test_observability_uses_no_forced_collection_or_native_trim():
    import inspect

    observability_source = inspect.getsource(observability)
    scheduled_source = inspect.getsource(server.daily_article_generation)

    assert "gc.collect(" not in observability_source
    assert "gc.collect(" not in scheduled_source
    assert "malloc_trim" not in observability_source
    assert "malloc_trim" not in scheduled_source


def test_enhancement_combined_status_one_bounded_read(monkeypatch):
    calls = []
    text = "VmRSS: 2048 kB\nRssAnon: 1024 kB\nRssFile: 768 kB\nRssShmem: 256 kB\nVmSwap: 0 kB\n"

    class Status(io.StringIO):
        def read(self, length=-1):
            calls.append(length)
            return super().read(length)

    monkeypatch.setattr(builtins, "open", lambda *_a, **_k: Status(text))
    monkeypatch.setattr(observability.sys, "platform", "linux")
    assert observability._sample_linux_status_memory() == {
        "current_rss_mb": 2.0, "rss_anon_mb": 1.0, "rss_file_mb": 0.75,
        "rss_shmem_mb": 0.25, "swap_mb": 0.0, "linux_memory_status": "available",
    }
    assert calls == [16385]


@pytest.mark.parametrize("text", ["VmRSS: -1 kB\n", "VmRSS: 4 MB\n", "VmRSS: 1 kB\nVmRSS: 2 kB\n", "VmRSS: 18446744073709551616 kB\n", "VmRSS: １２ kB\n", "x" * 16385])
def test_enhancement_status_malformed_or_oversized(text, monkeypatch):
    monkeypatch.setattr(builtins, "open", lambda *_a, **_k: io.StringIO(text))
    assert observability._read_linux_status_memory() == {"linux_memory_status": "unavailable"}


def test_enhancement_unsupported_and_missing_status(monkeypatch):
    monkeypatch.setattr(observability.sys, "platform", "darwin")
    monkeypatch.setattr(builtins, "open", lambda *_a, **_k: pytest.fail("unsupported procfs must not be read"))
    assert observability._sample_linux_status_memory() == {"linux_memory_status": "unsupported"}
    assert observability._sample_self_cgroup_memory() == {"cgroup_memory_status": "unsupported"}
    monkeypatch.setattr(builtins, "open", lambda *_a, **_k: (_ for _ in ()).throw(PermissionError()))
    assert observability._read_linux_status_memory() == {"linux_memory_status": "unavailable"}


def test_enhancement_process_start_cached_per_pid(monkeypatch):
    monkeypatch.setattr(observability.sys, "platform", "linux")
    monkeypatch.setattr(observability, "_process_start_identity", None)
    pid = [46]
    monkeypatch.setattr(observability.os, "getpid", lambda: pid[0])
    reads = []

    def read(path, limit):
        reads.append((path, limit))
        return f"{pid[0]} (name with ) parens) " + " ".join(["S"] + ["0"] * 18 + [str(123 + pid[0])])

    monkeypatch.setattr(observability, "_read_bounded", read)
    assert observability._sample_process_identity()["process_start_ticks"] == 169
    assert observability._sample_process_identity()["process_start_ticks"] == 169
    assert len(reads) == 1
    pid[0] = 47
    assert observability._sample_process_identity()["process_start_ticks"] == 170
    assert len(reads) == 2
    monkeypatch.setattr(observability, "_process_start_identity", None)
    monkeypatch.setattr(observability, "_read_bounded", lambda *_a: "malformed")
    assert observability._sample_process_identity() == {"process_pid": 47, "process_identity_status": "pid_only"}


def test_enhancement_disabled_tracing_does_not_report_false_zero(monkeypatch):
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", True)
    monkeypatch.setattr(observability.tracemalloc, "is_tracing", lambda: False)
    monkeypatch.setattr(observability.tracemalloc, "get_traced_memory", lambda: pytest.fail("disabled"))
    monkeypatch.setattr(observability.tracemalloc, "get_tracemalloc_memory", lambda: pytest.fail("disabled"))
    fields = observability._sample_python_heap_diagnostics()
    assert fields["python_tracing_status"] == "disabled"
    assert fields["tracemalloc_memory_status"] == "unavailable"
    assert "python_heap_current_mb" not in fields
    assert "python_allocated_blocks" in fields


def test_enhancement_tracing_counter_failure_does_not_change_tracing_or_peaks(monkeypatch):
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", True)
    monkeypatch.setattr(observability.tracemalloc, "is_tracing", lambda: True)
    monkeypatch.setattr(observability.tracemalloc, "get_traced_memory", lambda: (1024**2, 9 * 1024**2))
    def fail(*_a):
        raise RuntimeError("private")
    monkeypatch.setattr(observability.tracemalloc, "get_tracemalloc_memory", fail)
    for name in ("start", "stop", "reset_peak"):
        monkeypatch.setattr(observability.tracemalloc, name, lambda *_a: pytest.fail("must not alter tracing"))
    fields = observability._sample_python_heap_diagnostics()
    assert fields["python_heap_current_mb"] == 1.0
    assert fields["python_heap_peak_mb"] == 9.0
    assert fields["tracemalloc_memory_status"] == "unavailable"
    assert "tracemalloc_memory_bytes" not in fields
    monkeypatch.setattr(observability, "_python_heap_diagnostics_enabled", False)
    assert observability._sample_python_heap_diagnostics() == {
        "python_tracing_status": "not_enabled", "tracemalloc_memory_status": "unavailable",
    }


def _cgroup_fixture(monkeypatch, *, maximum="2000000000", root="/", group="/service", pid_text="46\n"):
    monkeypatch.setattr(observability.sys, "platform", "linux")
    monkeypatch.setattr(observability.os, "getpid", lambda: 46)
    relative = group[len(root):] if root != "/" and group.startswith(root) else group
    path = "/sys/fs/cgroup" + (relative if relative != "/" else "")
    files = {
        "/proc/self/cgroup": f"0::{group}\n",
        "/proc/self/mountinfo": f"1 0 0:1 {root} /sys/fs/cgroup rw - cgroup2 cgroup rw\n",
        path + "/cgroup.procs": pid_text,
        path + "/memory.current": "123456\n", path + "/memory.max": maximum + "\n",
        path + "/memory.stat": "anon 100000\nfile 23456\n",
    }
    reads = []

    def read(name, limit):
        reads.append((name, limit))
        value = files.get(name)
        return value if value is not None and len(value) <= limit else None

    monkeypatch.setattr(observability, "_read_bounded", read)
    return files, reads


@pytest.mark.parametrize("maximum,root,group", [("2000000000", "/", "/service"), ("max", "/tenant", "/tenant/service"), ("max", "/tenant", "/")])
def test_enhancement_cgroup_verified_self_scope(monkeypatch, maximum, root, group):
    _cgroup_fixture(monkeypatch, maximum=maximum, root=root, group=group)
    fields = observability._sample_self_cgroup_memory()
    assert fields["cgroup_memory_current_bytes"] == 123456
    assert fields["cgroup_memory_anon_bytes"] == 100000
    assert fields["cgroup_memory_file_bytes"] == 23456
    if maximum == "max":
        assert fields["cgroup_memory_status"] == "self_v2_unlimited"
        assert "cgroup_memory_limit_bytes" not in fields
    else:
        assert fields["cgroup_memory_limit_bytes"] == int(maximum)
        assert fields["cgroup_memory_status"] == "self_v2_finite"
    assert not any("render" in key or "headroom" in key for key in fields)


@pytest.mark.parametrize("name,value", [
    ("/proc/self/cgroup", "0::/../host\n"),
    ("/proc/self/cgroup", "0::/service\n1:memory:/host\n"),
    ("/proc/self/mountinfo", "1 0 0:1 / /outside rw - cgroup2 cgroup rw\n"),
    ("/sys/fs/cgroup/service/cgroup.procs", "146\n"),
    ("/sys/fs/cgroup/service/memory.current", "-1\n"),
    ("/sys/fs/cgroup/service/memory.max", "nonsense\n"),
    ("/sys/fs/cgroup/service/memory.stat", "anon 1\nanon 2\nfile 3\n"),
    ("/sys/fs/cgroup/service/memory.stat", "anon 1\nfile 3\nanon 2 extra\n"),
    ("/sys/fs/cgroup/service/memory.stat", "anon 1\n"),
])
def test_enhancement_cgroup_rejects_unsafe_or_malformed_scope(monkeypatch, name, value):
    files, reads = _cgroup_fixture(monkeypatch)
    files[name] = value
    fields = observability._sample_self_cgroup_memory()
    assert fields["cgroup_memory_status"] in {"unsupported", "unavailable"}
    assert len(fields) == 1
    if "cgroup.procs" in name:
        assert not any(path.endswith("memory.current") for path, _ in reads)


def test_enhancement_cgroup_moved_during_sample(monkeypatch):
    files, _ = _cgroup_fixture(monkeypatch)
    read = observability._read_bounded
    def moving_read(name, limit):
        value = read(name, limit)
        if name.endswith("memory.stat"):
            files["/proc/self/cgroup"] = "0::/different\n"
        return value
    monkeypatch.setattr(observability, "_read_bounded", moving_read)
    assert observability._sample_self_cgroup_memory() == {"cgroup_memory_status": "unavailable"}


def test_enhancement_cgroup_missing_and_ambiguous_mounts(monkeypatch):
    files, _ = _cgroup_fixture(monkeypatch)
    original = files["/proc/self/mountinfo"]
    files["/proc/self/mountinfo"] = original + original
    assert observability._sample_self_cgroup_memory() == {"cgroup_memory_status": "unavailable"}
    files["/proc/self/mountinfo"] = original
    del files["/sys/fs/cgroup/service/memory.stat"]
    assert observability._sample_self_cgroup_memory() == {"cgroup_memory_status": "unavailable"}


@pytest.mark.parametrize("writer,phase,sampled", [
    ("log_article_generation_memory", "job_started", True),
    ("log_article_generation_memory", "all_feed_fetch_completed", False),
    ("log_daily_brief_memory", "provider_returned", True),
    ("log_daily_brief_memory", "acceptance_evidence_persistence_completed", True),
    ("log_daily_brief_memory", "recipient_selection_completed", False),
    ("log_weekly_roundup_memory", "provider_returned", True),
])
def test_enhancement_marker_fields_privacy_and_selected_sampling(monkeypatch, writer, phase, sampled):
    logger = RecordingLogger()
    calls = []
    monkeypatch.setattr(observability, "_sample_process_rss_mb", lambda: 9.0)
    monkeypatch.setattr(observability, "_sample_process_identity", lambda: {"process_pid": 46, "process_start_ticks": 12, "process_identity_status": "pid_start_ticks", "email": "private"})
    monkeypatch.setattr(observability, "_sample_linux_status_memory", lambda: {"current_rss_mb": 8.0, "rss_anon_mb": 6.0, "linux_memory_status": "partial"})
    monkeypatch.setattr(observability, "_sample_python_heap_diagnostics", lambda: {"python_heap_current_mb": 2.0, "python_heap_peak_mb": 4.0, "python_allocated_blocks": 123, "gc_gen0_count": 4, "gc_gen1_count": 5, "gc_gen2_count": 6, "tracemalloc_memory_bytes": 200, "python_tracing_status": "active", "tracemalloc_memory_status": "available", "source": "private"})
    def cgroup():
        calls.append(True)
        return {"cgroup_memory_status": "self_v2_finite", "cgroup_memory_current_bytes": 1000}
    monkeypatch.setattr(observability, "_sample_self_cgroup_memory", cgroup)
    getattr(observability, writer)(logger, phase, 0, {"email": "private", "accepted_count": 1})
    line = logger.messages[0]
    for expected in ("current_rss_mb=8.0", "python_heap_peak_mb=4.0", "tracemalloc_memory_bytes=200", "python_allocated_blocks=123", "gc_gen2_count=6", "process_pid=46", "linux_memory_status=partial"):
        assert expected in line
    assert "private" not in line and "email" not in line and "source=" not in line
    assert bool(calls) == sampled
    assert ("cgroup_memory_status=not_sampled" in line) != sampled


def test_enhancement_each_collector_failure_preserves_phase(monkeypatch):
    def fail():
        raise RuntimeError("private exception")
    for name in ("_sample_process_rss_mb", "_sample_linux_status_memory", "_sample_python_heap_diagnostics", "_sample_process_identity", "_sample_self_cgroup_memory"):
        monkeypatch.setattr(observability, name, fail)
    for writer, phase in ((observability.log_article_generation_memory, "job_started"), (observability.log_daily_brief_memory, "scheduled_start"), (observability.log_weekly_roundup_memory, "provider_returned")):
        logger = RecordingLogger()
        writer(logger, phase, 0)
        assert len(logger.messages) == 1
        assert f"phase={phase}" in logger.messages[0]
        assert "unavailable" in logger.messages[0] and "private" not in logger.messages[0]


def test_enhancement_scheduler_listener_scope_and_fail_open(monkeypatch):
    from apscheduler.events import EVENT_JOB_EXECUTED, EVENT_JOB_ERROR
    from app import article_generation_observability as server_observability
    lines = RecordingLogger()
    monkeypatch.setattr(server, "logger", lines)
    # server imports app.*, whereas direct helper tests use backend.app.*.
    monkeypatch.setattr(server_observability, "_append_memory_measurements", lambda fields, **_k: None)
    for job in observability.SCHEDULED_MEMORY_JOB_IDS:
        server._observe_scheduled_callable_return(SimpleNamespace(code=EVENT_JOB_EXECUTED, job_id=job))
    assert len(lines.messages) == 8
    server._observe_scheduled_callable_return(SimpleNamespace(code=EVENT_JOB_ERROR, job_id="daily_brief"))
    server._observe_scheduled_callable_return(SimpleNamespace(code=EVENT_JOB_EXECUTED, job_id="cleanup_old_articles"))
    assert len(lines.messages) == 8
    assert all("phase=scheduled_callable_returned" in line for line in lines.messages)
    assert sum(callback == server._observe_scheduled_callable_return for callback, _mask in server.scheduler._listeners) == 1
    monkeypatch.setattr(server, "log_scheduled_callable_return_memory", lambda *_a: (_ for _ in ()).throw(RuntimeError("private")))
    server._observe_scheduled_callable_return(SimpleNamespace(code=EVENT_JOB_EXECUTED, job_id="daily_brief"))
    server._observe_scheduled_callable_return(object())


def test_enhancement_actual_executor_return_boundary_does_not_read_result(monkeypatch):
    from datetime import datetime, timezone
    from apscheduler.executors.base import run_coroutine_job
    events = []
    class Payload:
        def __str__(self):
            pytest.fail("result must not be inspected")
    async def callable_fixture():
        try:
            return Payload()
        finally:
            events.append("inside_finally")
    job = SimpleNamespace(func=callable_fixture, args=(), kwargs={}, id="daily_brief", misfire_grace_time=None, _jobstore_alias="default")
    monkeypatch.setattr(server, "log_scheduled_callable_return_memory", lambda *_a: events.append("external_return_observed"))
    returned = asyncio.run(run_coroutine_job(job, "default", [datetime.now(timezone.utc)], "test.inert"))
    assert events == ["inside_finally"]
    for event in returned:
        server._observe_scheduled_callable_return(event)
    assert events == ["inside_finally", "external_return_observed"]
    assert isinstance(returned[0].retval, Payload)
