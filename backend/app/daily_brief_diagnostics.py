"""Event-loop-thread Resend handler overlap, not network arrival or queue depth.

Only the instantaneous gauge exists between Daily runs. No request, task,
message, event or completed-run history is kept. The async handler and Daily
job run on the same serving loop; updates contain no suspension or mutex.
Other threads/workers are deliberately outside this measurement.
"""

import asyncio
from dataclasses import dataclass
from threading import local
from weakref import ref


MAPPING_PHASES = frozenset({
    "first_mapping_upsert_completed",
    "first_mapping_readback_completed",
    "first_retained_reconciliation_completed",
    "tenth_mapping_completed",
})


@dataclass
class _Window:
    owner: int
    started_at: float
    opening: int
    peak: int
    starts: int = 0
    completions: int = 0


class _State(local):
    in_flight = 0
    window_ref = None

    @property
    def window(self):
        return self.window_ref() if self.window_ref is not None else None


_state = _State()


def open_window(started_at):
    """Only the submitting task owns markers; never replace an overlapping run."""
    owner = asyncio.current_task()
    if owner is None or started_at is None or _state.window is not None:
        return None
    current = _state.in_flight
    window = _Window(id(owner), started_at, current, current)
    # The Daily callable owns the only long-lived strong reference. Even if
    # cleanup itself fails, a dead window cannot block the next invocation.
    _state.window_ref = ref(window)
    return window


def mapping_origin():
    w = _state.window
    if w is not None and w.owner == id(asyncio.current_task()):
        return w.started_at
    return None


def close_window(window):
    if window is _state.window:
        _state.window_ref = None


def handler_started():
    current = _state.in_flight + 1
    w = _state.window
    if w is not None:
        w.starts += 1
        w.peak = max(w.peak, current)
    _state.in_flight = current


def handler_exited():
    """Includes ignored, failed and cancelled handlers, also those open at entry."""
    _state.in_flight -= 1
    w = _state.window
    if w is not None:
        w.completions += 1


def append_counts(fields, *, scheduled_return=False):
    """APScheduler dispatch is outside the callable; never borrow a run's totals."""
    try:
        if not scheduled_return:
            w = _state.window
            if w is None or w.owner != id(asyncio.current_task()):
                return
            fields.extend((f"webhook_opening={w.opening}", f"webhook_starts={w.starts}",
                           f"webhook_completions={w.completions}", f"webhook_peak={w.peak}"))
        fields.append(f"webhook_in_flight={_state.in_flight}")
        fields.append("webhook_scope=loop_thread")
    except Exception:
        pass
