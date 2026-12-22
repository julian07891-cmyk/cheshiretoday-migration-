import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { getApiUrl } from '../../utils/api';

const OPERATIONS = {
  article_generation: 'Article generation',
  article_import: 'Article import',
  article_maintenance: 'Article maintenance',
  daily_brief: 'Daily Brief',
  weekly_roundup: 'Weekly Roundup',
  manual_newsletter: 'Manual newsletter',
  admin_ai: 'Admin AI',
  provider_evidence: 'Provider evidence',
};
const MAX_AGE_MS = 30000;
const EXPIRED = 'Snapshot expired. Refresh to check again.';

function readSnapshot(data, elapsedMs) {
  const { instance_id: instance, process_id: pid, snapshot_at: timestamp,
    active_counts: counts, coverage_age_seconds: age } = data;
  const utc = typeof timestamp === 'string' &&
    /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d{1,6})?(?:Z|\+00:00)$/.exec(timestamp);
  const time = utc && Date.parse(timestamp);
  if (!utc || !Number.isFinite(time) || new Date(time).toISOString().slice(0, 19) !== utc[1] ||
      typeof instance !== 'string' || !/^[A-Za-z0-9_.-]{1,128}$/.test(instance) ||
      instance.toLowerCase() === 'unknown' || !Number.isSafeInteger(pid) || pid <= 0) {
    return { message: 'Invalid process or snapshot time.' };
  }

  const identity = { instance, pid, utc: utc[1].replace('T', ' ') };
  const keys = Object.keys(OPERATIONS);
  if (data.status !== 'known' || data.reason !== 'ok' ||
      data.scope !== 'process_local' || data.all_instances_covered !== false ||
      data.coverage_version !== 'active_operations_v1' || !Number.isFinite(age) || age < 0 ||
      !counts || typeof counts !== 'object' || Array.isArray(counts) ||
      Object.keys(counts).length !== keys.length ||
      !keys.every(key => Number.isSafeInteger(counts[key]) && counts[key] >= 0)) {
    return { ...identity, message: 'Coverage unavailable or incomplete.' };
  }

  // Include both server coverage age and time in transit. Never grant a fresh
  // 30 seconds on arrival, even if the client clock is behind the server.
  const snapshotAge = Date.now() - time;
  const remaining = Math.floor(MAX_AGE_MS - age * 1000 - Math.max(snapshotAge, elapsedMs));
  if (snapshotAge < 0 || !Number.isFinite(remaining) || remaining <= 0) {
    return { ...identity, message: 'Stale or invalid snapshot time.' };
  }
  return {
    ...identity, counts, remaining,
    status: keys.some(key => counts[key] > 0) ? 'ACTIVE' : 'INACTIVE',
    message: 'Valid coverage · fresh for up to 30 seconds from verification.',
  };
}

export default function OperationalActivityPanel({ getAuthHeaders, sessionKey }) {
  const [reading, setReading] = useState({ message: 'Refresh to check activity.' });
  const current = useRef(null);
  const expiresAt = useRef(0);

  useEffect(() => {
    const invalidate = () => {
      if (!current.current) return;
      current.current.abort();
      current.current = null;
      setReading({ message: EXPIRED });
    };
    const onVisibility = () => { if (document.hidden) invalidate(); };
    const onStorage = event => { if (event.key === null || event.key === sessionKey) invalidate(); };
    const onFocus = () => { if (Date.now() >= expiresAt.current) invalidate(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', invalidate);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', invalidate);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      current.current?.abort();
    };
  }, [sessionKey]);

  const refresh = async () => {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    setReading({ message: 'Checking coverage…' });
    const started = performance.now();
    expiresAt.current = Date.now() + 10000;
    let timer = setTimeout(() => {
      controller.abort();
      setReading({ message: 'Request timed out. Refresh to retry.' });
    }, 10000);
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
    try {
      const headers = getAuthHeaders();
      if (!headers.Authorization) throw new Error();
      const response = await fetch(`${getApiUrl()}/api/admin/active-operations`, {
        headers, cache: 'no-store', signal,
      });
      if (response.status !== 200) throw new Error();
      const data = await response.json();
      if (signal.aborted) return;
      clearTimeout(timer);
      const next = readSnapshot(data, performance.now() - started);
      setReading(next);
      if (next.remaining) {
        expiresAt.current = Date.now() + next.remaining;
        timer = setTimeout(() => setReading({ message: EXPIRED }), next.remaining);
      }
    } catch {
      if (signal.aborted) return;
      clearTimeout(timer);
      setReading({ message: 'Activity unavailable. Refresh to retry.' });
    }
  };

  const status = reading.status || 'UNKNOWN';
  const colour = {
    ACTIVE: 'bg-amber-100 text-amber-900',
    INACTIVE: 'bg-emerald-100 text-emerald-900',
    UNKNOWN: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100',
  }[status];

  return (
    <Card className="mb-6 p-4 sm:p-6" role="region" aria-labelledby="activity-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight" id="activity-title">Operational Activity</h2>
        <Button type="button" variant="outline" className="min-h-11" onClick={refresh}
          aria-label="Refresh operational activity">
          <RefreshCw aria-hidden="true" /> Refresh
        </Button>
      </div>
      <div role="status" aria-atomic="true" className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colour}`}>{status}</span>
        <span>{reading.message}</span>
        {status === 'ACTIVE' && (
          <span className="sr-only">{Object.entries(OPERATIONS)
            .filter(([key]) => reading.counts[key] > 0)
            .map(([key, label]) => `${label}: ${reading.counts[key]}`).join(', ')}</span>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
        This process only. Does not cover other processes or queued work.
      </p>
      {reading.instance && (
        <p className="mt-2 break-words text-sm">
          Instance <span className="break-all font-medium">{reading.instance}</span> · PID {reading.pid}
          <span className="block sm:inline sm:ml-4">Snapshot {reading.utc} UTC</span>
        </p>
      )}
      <dl className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(OPERATIONS).map(([key, label]) => (
          <div key={key} className="flex justify-between gap-2 border-t py-2 text-sm dark:border-gray-700">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">{reading.counts?.[key] ?? '—'}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
