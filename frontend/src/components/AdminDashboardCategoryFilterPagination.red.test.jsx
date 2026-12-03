import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboard from './AdminDashboard';

jest.mock('@/lib/utils', () => ({ cn: (...values) => values.filter(Boolean).join(' ') }), { virtual: true });
jest.mock('@/components/ui/button', () => ({ buttonVariants: () => '' }), { virtual: true });
jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => () => null);

test('loaded category-filter candidates remain available after the existing pagination debounce', async () => {
  jest.useFakeTimers();
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const original = { fetch: global.fetch, abort: AbortSignal.timeout, log: console.log };
  const inventory = Array.from({ length: 101 }, (_, index) => ({
    id: `fixture-${index}`, title: `Offline article ${index}`, content: 'Inert fixture.',
    category: index < 50 ? 'Local News' : 'Finance', tags: [],
    publishedDate: '2026-12-02T06:00:00Z',
  }));
  const reads = [];
  const response = body => ({ ok: true, status: 200, json: async () => body });
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const flush = async () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
  const rows = () => Array.from(container.querySelectorAll('[data-testid]'))
    .filter(node => /^article-row-fixture-\d+$/.test(node.dataset.testid));
  console.log = jest.fn();
  AbortSignal.timeout = jest.fn(() => undefined);
  localStorage.setItem('cheshire_admin_token', 'offline-fixture-not-a-credential');
  global.fetch = jest.fn(async (input, options = {}) => {
    if (options.method && options.method !== 'GET') throw new Error('Offline diagnostic forbids mutation');
    const { pathname, searchParams } = new URL(String(input), 'http://localhost');
    if (pathname === '/api/admin/verify') return response({ success: true });
    if (pathname === '/api/admin/stats') return response({ articles: { total: 101, by_category: {} } });
    if (pathname === '/api/admin/subscribers') return response({ subscribers: [] });
    if (pathname === '/api/admin/jobs') return response({ jobs: [] });
    if (pathname === '/api/jobs/meta/options') return response({ locations: [], categories: [], job_types: [] });
    if (pathname === '/api/admin/articles') {
      const skip = Number(searchParams.get('skip') || 0);
      const limit = Number(searchParams.get('limit') || 50);
      reads.push({ skip, limit, search: searchParams.get('search') || '' });
      return response({ articles: inventory.slice(skip, skip + limit), total: inventory.length });
    }
    throw new Error(`Unexpected offline fixture read: ${pathname}`);
  });
  try {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />));
    await flush();
    await act(async () => container.querySelector('[data-testid="tab-articles"]').click());
    await act(async () => jest.advanceTimersByTime(300));
    await flush();
    expect(rows()).toHaveLength(50);
    const more = Array.from(container.querySelectorAll('button')).find(n => n.textContent.trim() === 'Load More Articles');
    expect(more).toBeDefined();
    await act(async () => more.click());
    await flush();
    expect(rows()).toHaveLength(100);
    expect(container.querySelector('[data-testid="article-row-fixture-50"]')).not.toBeNull();
    const beforeDebounce = { loaded: rows().length, financeLoaded: rows().filter(n => n.textContent.includes('Finance')).length };
    await act(async () => jest.advanceTimersByTime(300));
    await flush();
    original.log('CATEGORY_FILTER_PAGINATION_DIAGNOSTIC', JSON.stringify({ beforeDebounce,
      afterDebounce: { loaded: rows().length, financeLoaded: rows().filter(n => n.textContent.includes('Finance')).length }, reads }));
    expect(rows()).toHaveLength(100);
    expect(container.querySelector('[data-testid="article-row-fixture-50"]')).not.toBeNull();
  } finally {
    act(() => root.unmount());
    container.remove();
    localStorage.removeItem('cheshire_admin_token');
    global.fetch = original.fetch;
    AbortSignal.timeout = original.abort;
    console.log = original.log;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    jest.useRealTimers();
    jest.restoreAllMocks();
  }
});
