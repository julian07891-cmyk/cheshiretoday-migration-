"""Non-sensitive observability helpers for scheduled article generation."""

from __future__ import annotations

import gc
import math
import os
import posixpath
import sys
import time
import tracemalloc
from typing import Mapping

from . import daily_brief_diagnostics as daily_diagnostics

try:
    import resource
except ImportError:  # pragma: no cover - exercised through the None fallback
    resource = None


LOG_PREFIX = "article_generation_memory"
WEEKLY_LOG_PREFIX = "weekly_roundup_memory"
DAILY_BRIEF_LOG_PREFIX = "daily_brief_memory"
SCHEDULED_RETURN_LOG_PREFIX = "scheduled_return_memory"
SCHEDULED_MEMORY_JOB_IDS = frozenset({
    "morning_article_generation", "midday_article_generation",
    "evening_article_generation", "daily_brief",
    *(f"weekly_roundup_batch_{number}" for number in range(1, 5)),
})
NUB_LOG_PREFIX = "nub_pipeline_progress"

APPROVED_PHASES = frozenset(
    {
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
)

APPROVED_COUNT_FIELDS = frozenset(
    {
        "active_record_count",
        "archived_record_count",
        "candidate_count",
        "uk_candidate_count",
        "finance_candidate_count",
        "uk_imported_count",
        "finance_imported_count",
        "local_candidate_count",
        "local_imported_count",
        "business_imported_count",
        "tech_imported_count",
        "document_count",
    }
)

_PYTHON_HEAP_FIELD_ORDER = (
    "python_heap_current_mb",
    "python_heap_peak_mb",
    "python_allocated_blocks",
    "gc_gen0_count",
    "gc_gen1_count",
    "gc_gen2_count",
    "tracemalloc_memory_bytes",
)
_python_heap_diagnostics_enabled = False
_process_start_identity = None

WEEKLY_ROUNDUP_PHASES = frozenset(
    {
        "subscriber_materialisation_completed",
        "analytics_materialisation_completed",
        "recipient_selection_completed",
        "delivery_preparation_completed",
        "message_rendering_completed",
        "provider_returned",
        "function_returned",
    }
)

WEEKLY_ROUNDUP_COUNT_FIELDS = frozenset(
    {
        "subscriber_count",
        "analytics_row_count",
        "priority_count",
        "engaged_count",
        "selected_count",
        "prepared_count",
        "skipped_count",
        "message_count",
        "accepted_count",
    }
)

DAILY_BRIEF_PHASES = frozenset(
    {
        *daily_diagnostics.MAPPING_PHASES,
        "scheduled_start",
        "subscriber_materialisation_completed",
        "candidate_context_preparation_completed",
        "recipient_selection_completed",
        "article_selection_completed",
        "delivery_preparation_completed",
        "provider_returned",
        "acceptance_evidence_snapshot_completed",
        "acceptance_evidence_persistence_completed",
        "digest_result_persistence_completed",
        "send_ledger_persistence_completed",
        "batch_cursor_persistence_completed",
        "completion_persistence_completed",
        "function_returned",
    }
)

DAILY_BRIEF_COUNT_FIELDS = frozenset(
    {
        "subscriber_count",
        "candidate_count",
        "priority_count",
        "rotating_count",
        "selected_count",
        "article_count",
        "prepared_count",
        "skipped_count",
        "accepted_count",
        "acceptance_evidence_count",
        "accepted_recipient_count",
        "attempted_evidence_count",
        "inserted_evidence_count",
        "ledger_row_count",
    }
)

NUB_PIPELINE_EVENTS = frozenset(
    {
        "inventory_discovered",
        "entered_local_loop",
        "rejected_pre_rewrite",
        "reached_public_cap_check",
        "reached_ai_budget_check",
        "rewrite_attempted",
        "distinct_rewrite",
        "provider_failure",
        "unusable_output",
        "identical_or_furniture_only",
        "routed_manual_review",
        "inserted_public",
        "duplicate_insert_skipped",
    }
)

NUB_PRE_REWRITE_REASONS = frozenset(
    {
        "duplicate_title",
        "duplicate_url",
        "missing_image",
        "weak_image",
        "manchester_source",
        "obituary",
        "county_wide_review",
        "editorial_reject",
        "low_utility_review",
        "crime",
        "not_useful_review",
        "locality_conflict_review",
        "topic_cap_review",
        "duplicate_image",
        "stale_review",
    }
)


def prepare_article_generation_memory_observability() -> None:
    """Enable bounded heap counters once without disturbing existing tracing."""
    global _python_heap_diagnostics_enabled

    try:
        if not tracemalloc.is_tracing():
            # One frame is sufficient for current/peak counters and minimises
            # tracing overhead. Tracing remains active across scheduled runs so
            # the next job start is comparable with the previous completion.
            tracemalloc.start(1)
        _python_heap_diagnostics_enabled = True
    except Exception:
        # Diagnostics must never prevent scheduled article generation.
        _python_heap_diagnostics_enabled = False


def _sample_python_heap_diagnostics() -> dict[str, float | int | str]:
    """Return fixed-size counters; never inspect objects or take snapshots."""
    if not _python_heap_diagnostics_enabled:
        return {"python_tracing_status": "not_enabled", "tracemalloc_memory_status": "unavailable"}

    fields: dict[str, float | int | str] = {}
    try:
        active = tracemalloc.is_tracing()
        fields["python_tracing_status"] = "active" if active else "disabled"
        if active:
            current_bytes, peak_bytes = tracemalloc.get_traced_memory()
            for key, value in (("python_heap_current_mb", current_bytes),
                               ("python_heap_peak_mb", peak_bytes)):
                if isinstance(value, int) and not isinstance(value, bool) and value >= 0:
                    fields[key] = value / (1024 * 1024)
            try:
                overhead = tracemalloc.get_tracemalloc_memory()
                if isinstance(overhead, int) and not isinstance(overhead, bool) and overhead >= 0:
                    fields["tracemalloc_memory_bytes"] = overhead
                    fields["tracemalloc_memory_status"] = "available"
            except Exception:
                pass
            fields.setdefault("tracemalloc_memory_status", "unavailable")
    except Exception:
        fields["python_tracing_status"] = "unavailable"
    fields.setdefault("tracemalloc_memory_status", "unavailable")

    try:
        allocated_blocks = sys.getallocatedblocks()
        if isinstance(allocated_blocks, int) and allocated_blocks >= 0:
            fields["python_allocated_blocks"] = allocated_blocks
    except Exception:
        pass

    try:
        gc_counts = gc.get_count()
        if len(gc_counts) == 3:
            for generation, value in enumerate(gc_counts):
                if isinstance(value, int) and value >= 0:
                    fields[f"gc_gen{generation}_count"] = value
    except Exception:
        pass

    return fields


def _ru_maxrss_to_mb(ru_maxrss: float, platform_name: str) -> float | None:
    """Convert ru_maxrss to MiB using the platform's documented units."""
    value = float(ru_maxrss)
    if platform_name == "linux":
        return value / 1024
    if platform_name == "darwin":
        return value / (1024 * 1024)
    return None


def _sample_process_rss_mb() -> float | None:
    if resource is None:
        return None
    usage = resource.getrusage(resource.RUSAGE_SELF)
    return _ru_maxrss_to_mb(usage.ru_maxrss, sys.platform)


def _sample_current_rss_mb() -> float | None:
    """Compatibility accessor; production markers use the combined status read."""
    return _read_linux_status_memory().get("current_rss_mb")


def _read_bounded(path: str, limit: int) -> str | None:
    """No unbounded reads or error text (which could contain private paths)."""
    try:
        with open(path, encoding="utf-8") as handle:
            text = handle.read(limit + 1)
        return text if len(text) <= limit else None
    except Exception:
        return None


def _unsigned_counter(text: str) -> int | None:
    if not text or len(text) > 20 or not text.isascii() or not text.isdecimal():
        return None
    value = int(text)
    return value if value <= 2**64 - 1 else None


def _read_linux_status_memory() -> dict:
    text = _read_bounded("/proc/self/status", 16384)
    if text is None:
        return {"linux_memory_status": "unavailable"}
    names = {"VmRSS": "current_rss_mb", "RssAnon": "rss_anon_mb",
             "RssFile": "rss_file_mb", "RssShmem": "rss_shmem_mb", "VmSwap": "swap_mb"}
    result, seen = {}, set()
    for line in text.splitlines():
        label, separator, value = line.partition(":")
        label = label.strip()
        if separator != ":" or label not in names:
            continue
        key = names[label]
        if label in seen:
            result.pop(key, None)
            continue
        seen.add(label)
        parts = value.split()
        number = _unsigned_counter(parts[0]) if len(parts) == 2 and parts[1] == "kB" else None
        if number is not None:
            result[key] = number / 1024
    result["linux_memory_status"] = "available" if len(result) == len(names) else "partial" if result else "unavailable"
    return result


def _sample_linux_status_memory() -> dict:
    if sys.platform != "linux":
        return {"linux_memory_status": "unsupported"}
    return _read_linux_status_memory()


def _sample_process_identity() -> dict:
    global _process_start_identity
    pid = os.getpid()
    result = {"process_pid": pid, "process_identity_status": "pid_only"}
    if sys.platform != "linux":
        return result
    if _process_start_identity is not None and _process_start_identity[0] == pid:
        result.update(process_start_ticks=_process_start_identity[1], process_identity_status="pid_start_ticks")
        return result
    text = _read_bounded("/proc/self/stat", 4096)
    if text is not None:
        prefix, separator, tail = text.rpartition(")")
        parts = tail.split()
        if separator and prefix.partition(" (")[0] == str(pid) and len(parts) > 19:
            ticks = _unsigned_counter(parts[19])
            if ticks is not None:
                _process_start_identity = (pid, ticks)
                result.update(process_start_ticks=ticks, process_identity_status="pid_start_ticks")
    return result


def _canonical_cgroup_path(path: str) -> bool:
    return (path.startswith("/") and "\\" not in path and "\x00" not in path
            and posixpath.normpath(path) == path and not path.startswith("//"))


def _sample_self_cgroup_memory() -> dict:
    """Best-effort v2 accounting, NOT the effective Render/ancestor limit.

    Refuse ambiguous mounts, escaped paths, indirect parent membership, v1 and
    changing membership. Read only two deterministic candidates; never walk.
    """
    if sys.platform != "linux":
        return {"cgroup_memory_status": "unsupported"}
    unavailable = {"cgroup_memory_status": "unavailable"}
    membership = _read_bounded("/proc/self/cgroup", 4096)
    mounts = _read_bounded("/proc/self/mountinfo", 65536)
    if membership is None or mounts is None:
        return unavailable
    rows = membership.splitlines()
    if len(rows) != 1 or not rows[0].startswith("0::"):
        return {"cgroup_memory_status": "unsupported"}
    group = rows[0][3:]
    if not _canonical_cgroup_path(group):
        return unavailable
    matches = []
    for line in mounts.splitlines():
        before, separator, after = line.partition(" - ")
        parts = before.split()
        if separator and after.split()[:1] == ["cgroup2"]:
            if len(parts) < 6 or parts[4] != "/sys/fs/cgroup" or not _canonical_cgroup_path(parts[3]):
                return unavailable
            matches.append(parts[3])
    if len(matches) != 1:
        return unavailable
    root = matches[0]
    candidates = [group]
    if root != "/" and (group == root or group.startswith(root + "/")):
        candidates.insert(0, group[len(root):] or "/")
    verified = []
    pid = str(os.getpid())
    for relative in dict.fromkeys(candidates):
        path = "/sys/fs/cgroup" + (relative if relative != "/" else "")
        procs = _read_bounded(path + "/cgroup.procs", 16384)
        if procs is not None and pid in procs.splitlines():
            verified.append(path)
    if len(verified) != 1:
        return unavailable
    path = verified[0]
    current = _read_bounded(path + "/memory.current", 128)
    maximum = _read_bounded(path + "/memory.max", 128)
    stat = _read_bounded(path + "/memory.stat", 8192)
    if current is None or maximum is None or stat is None:
        return unavailable
    used = _unsigned_counter(current.strip())
    limit = _unsigned_counter(maximum.strip())
    if used is None or (limit is None and maximum.strip() != "max"):
        return unavailable
    result = {"cgroup_memory_status": "self_v2_unlimited" if limit is None else "self_v2_finite",
              "cgroup_memory_current_bytes": used}
    if limit is not None:
        result["cgroup_memory_limit_bytes"] = limit
    seen = set()
    for line in stat.splitlines():
        parts = line.split()
        if parts and parts[0] in {"anon", "file"}:
            if len(parts) != 2:
                return unavailable
            key = "cgroup_memory_" + parts[0] + "_bytes"
            number = _unsigned_counter(parts[1])
            if parts[0] in seen or number is None:
                return unavailable
            seen.add(parts[0])
            result[key] = number
    if seen != {"anon", "file"} or membership != _read_bounded("/proc/self/cgroup", 4096):
        return unavailable
    if pid not in (_read_bounded(path + "/cgroup.procs", 16384) or "").splitlines():
        return unavailable
    return result


_MEMORY_NUMERIC_FIELDS = (
    "current_rss_mb", *_PYTHON_HEAP_FIELD_ORDER, "process_pid", "process_start_ticks",
    "rss_anon_mb", "rss_file_mb", "rss_shmem_mb", "swap_mb",
    "cgroup_memory_current_bytes", "cgroup_memory_limit_bytes",
    "cgroup_memory_anon_bytes", "cgroup_memory_file_bytes",
)
_MEMORY_STATUS_VALUES = {
    "python_tracing_status": {"active", "disabled", "not_enabled", "unavailable"},
    "tracemalloc_memory_status": {"available", "unavailable"},
    "process_identity_status": {"pid_only", "pid_start_ticks", "unavailable"},
    "linux_memory_status": {"available", "partial", "unsupported", "unavailable"},
    "cgroup_memory_status": {"self_v2_finite", "self_v2_unlimited", "unsupported", "unavailable", "not_sampled"},
}


def _append_memory_measurements(fields: list[str], *, cgroup: bool = False,
                                include_headroom: bool = False) -> None:
    """Each optional collector fails independently; logs contain only allowlists."""
    diagnostics = {}
    for sampler, status in (
        (_sample_linux_status_memory, "linux_memory_status"),
        (_sample_python_heap_diagnostics, "python_tracing_status"),
        (_sample_process_identity, "process_identity_status"),
    ):
        try:
            diagnostics.update(sampler())
        except Exception:
            diagnostics[status] = "unavailable"
    if cgroup:
        try:
            diagnostics.update(_sample_self_cgroup_memory())
        except Exception:
            diagnostics["cgroup_memory_status"] = "unavailable"
    else:
        diagnostics["cgroup_memory_status"] = "not_sampled"
    for key in _MEMORY_NUMERIC_FIELDS:
        value = diagnostics.get(key)
        if isinstance(value, bool) or not isinstance(value, (int, float)) or value < 0:
            continue
        if isinstance(value, float):
            if math.isfinite(value):
                fields.append(f"{key}={value:.1f}")
        else:
            fields.append(f"{key}={value}")
    for key, permitted in _MEMORY_STATUS_VALUES.items():
        if isinstance(diagnostics.get(key), str) and diagnostics[key] in permitted:
            fields.append(f"{key}={diagnostics[key]}")
    if include_headroom and diagnostics.get("cgroup_memory_status") == "self_v2_finite":
        limit = diagnostics.get("cgroup_memory_limit_bytes")
        used = diagnostics.get("cgroup_memory_current_bytes")
        if type(limit) is int and type(used) is int and limit > 0 and used >= 0:
            fields.append(f"cgroup_memory_headroom_bytes={max(0, limit - used)}")


def log_scheduled_callable_return_memory(logger, job_id: str) -> None:
    """Normal callable return only: not successful publication or email delivery."""
    try:
        if job_id not in SCHEDULED_MEMORY_JOB_IDS:
            return
        fields = [SCHEDULED_RETURN_LOG_PREFIX, "phase=scheduled_callable_returned", f"job={job_id}"]
        try:
            high_water = _sample_process_rss_mb()
            if high_water is not None:
                fields.append(f"rss_mb={high_water:.1f}")
        except Exception:
            pass
        _append_memory_measurements(fields, cgroup=True)
        if job_id == "daily_brief":
            daily_diagnostics.append_counts(fields, scheduled_return=True)
        logger.info(" ".join(fields))
    except Exception:
        return


def log_article_generation_memory(
    logger,
    phase: str,
    started_at: float,
    counts: Mapping[str, object] | None = None,
) -> None:
    """Emit one safe phase marker without ever interrupting production work."""
    try:
        if phase not in APPROVED_PHASES:
            return

        elapsed_seconds = max(0.0, time.monotonic() - float(started_at))
        fields = [
            LOG_PREFIX,
            f"phase={phase}",
            f"elapsed_seconds={elapsed_seconds:.2f}",
        ]

        try:
            rss_mb = _sample_process_rss_mb()
        except Exception:
            rss_mb = None

        if rss_mb is not None:
            fields.append(f"rss_mb={rss_mb:.1f}")

        _append_memory_measurements(fields, cgroup=phase in {"job_started", "job_completed"})

        for key, value in (counts or {}).items():
            if key not in APPROVED_COUNT_FIELDS:
                continue
            if isinstance(value, bool) or not isinstance(value, int):
                continue
            fields.append(f"{key}={value}")

        logger.info(" ".join(fields))
    except Exception:
        return


def start_weekly_roundup_memory_observability() -> float | None:
    """Start bounded heap tracing when needed and return a monotonic origin."""
    try:
        prepare_article_generation_memory_observability()
        return time.monotonic()
    except Exception:
        return None


def log_weekly_roundup_memory(
    logger,
    phase: str,
    started_at: float | None,
    counts: Mapping[str, object] | None = None,
) -> None:
    """Emit one privacy-safe Weekly Roundup memory checkpoint, fail-open."""
    try:
        if phase not in WEEKLY_ROUNDUP_PHASES or started_at is None:
            return
        fields = [
            WEEKLY_LOG_PREFIX,
            f"phase={phase}",
            f"elapsed_seconds={max(0.0, time.monotonic() - float(started_at)):.2f}",
        ]
        try:
            high_water = _sample_process_rss_mb()
        except Exception:
            high_water = None
        if high_water is not None:
            fields.append(f"rss_mb={high_water:.1f}")
        _append_memory_measurements(fields, cgroup=phase in {"subscriber_materialisation_completed", "provider_returned"})
        for key, value in (counts or {}).items():
            if key in WEEKLY_ROUNDUP_COUNT_FIELDS and isinstance(value, int) and not isinstance(value, bool) and value >= 0:
                fields.append(f"{key}={value}")
        logger.info(" ".join(fields))
    except Exception:
        return


def start_daily_brief_memory_observability() -> float | None:
    """Start the existing bounded heap tracing for one scheduled Daily Brief."""
    try:
        prepare_article_generation_memory_observability()
        return time.monotonic()
    except Exception:
        return None


def log_daily_brief_memory(
    logger,
    phase: str,
    started_at: float | None,
    counts: Mapping[str, object] | None = None,
) -> None:
    """Emit a safe Daily Brief checkpoint; heap peak is process-cumulative."""
    try:
        if phase not in DAILY_BRIEF_PHASES or started_at is None:
            return
        fields = [
            DAILY_BRIEF_LOG_PREFIX,
            f"phase={phase}",
            f"elapsed_seconds={max(0.0, time.monotonic() - float(started_at)):.2f}",
        ]
        try:
            high_water = _sample_process_rss_mb()
        except Exception:
            high_water = None
        if high_water is not None:
            fields.append(f"rss_mb={high_water:.1f}")
        mapping = phase in daily_diagnostics.MAPPING_PHASES
        _append_memory_measurements(fields, cgroup=mapping or phase in {
            "scheduled_start", "provider_returned", "acceptance_evidence_persistence_completed",
        }, include_headroom=mapping)
        daily_diagnostics.append_counts(fields)
        for key, value in (counts or {}).items():
            if (
                key in DAILY_BRIEF_COUNT_FIELDS
                and isinstance(value, int)
                and not isinstance(value, bool)
                and value >= 0
            ):
                fields.append(f"{key}={value}")
        logger.info(" ".join(fields))
    except Exception:
        return


class NubPipelineCounters:
    """Fixed-cardinality counters for one local-feed processing pass."""

    def __init__(self) -> None:
        self._counts = {event: 0 for event in NUB_PIPELINE_EVENTS}
        self._rejection_counts = {
            reason: 0 for reason in NUB_PRE_REWRITE_REASONS
        }

    def increment(self, event: str, reason: str | None = None) -> None:
        try:
            if event not in NUB_PIPELINE_EVENTS:
                return
            self._counts[event] += 1
            if event == "rejected_pre_rewrite" and reason in NUB_PRE_REWRITE_REASONS:
                self._rejection_counts[reason] += 1
        except Exception:
            return

    def snapshot(self) -> dict[str, int]:
        try:
            result = dict(self._counts)
            result.update(
                {
                    f"rejected_{reason}": count
                    for reason, count in self._rejection_counts.items()
                    if count
                }
            )
            return result
        except Exception:
            return {}

    def log(self, logger) -> None:
        try:
            fields = [NUB_LOG_PREFIX, "scope=local_rss"]
            fields.extend(
                f"{key}={value}" for key, value in self.snapshot().items()
            )
            logger.info(" ".join(fields))
        except Exception:
            return
