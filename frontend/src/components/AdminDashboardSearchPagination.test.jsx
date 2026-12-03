import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboard from './AdminDashboard';

jest.mock('@/lib/utils', () => ({ cn: (...values) => values.filter(Boolean).join(' ') }), { virtual: true });
jest.mock('@/components/ui/button', () => ({ buttonVariants: () => '' }), { virtual: true });
jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => () => null);

const response = body => ({ ok: true, status: 200, json: async () => body });
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
const article = index => ({ id: `fixture-${index}`, title: `${index < 61 ? 'Finance' : 'Local'} article ${index}`,
  content: 'Inert fixture.', category: index < 61 ? 'Finance' : 'Local News', tags: [],
  publishedDate: `2026-12-${String(3 - Math.floor(index / 50)).padStart(2, '0')}T06:00:00Z` });

describe('Admin search and loaded-page request lifecycle', () => {
  let root, container, original, inventory, reads, hold, unexpected, delayedAction;
  const flush = async () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
  const click = async node => { expect(node).toBeTruthy(); await act(async () => node.click()); await flush(); };
  const button = text => Array.from(container.querySelectorAll('button')).find(n => n.textContent.trim() === text);
  const rowIds = () => Array.from(container.querySelectorAll('[data-testid]')).map(n => n.dataset.testid)
    .filter(id => /^article-row-fixture-\d+$/.test(id)).map(id => id.slice('article-row-'.length));
  const search = async value => {
    const input = container.querySelector('[data-testid="admin-article-search"]');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flush();
  };
  const tick = async (ms = 300) => { await act(async () => jest.advanceTimersByTime(ms)); await flush(); };
  const render = async () => {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />));
    await flush();
    await click(container.querySelector('[data-testid="tab-articles"]'));
    await tick();
  };
  const expected = items => items.map(a => a.id);

  beforeEach(() => {
    jest.useFakeTimers();
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    original = { fetch: global.fetch, abort: AbortSignal.timeout, resize: global.ResizeObserver, scroll: HTMLElement.prototype.scrollIntoView };
    AbortSignal.timeout = jest.fn(() => undefined);
    global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    HTMLElement.prototype.scrollIntoView = jest.fn();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    localStorage.setItem('cheshire_admin_token', 'offline-fixture-not-a-credential');
    inventory = Array.from({ length: 121 }, (_, i) => article(i));
    reads = []; hold = null; unexpected = []; delayedAction = null;
    container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container);
    global.fetch = jest.fn(async (input, options = {}) => {
      const { pathname, searchParams } = new URL(String(input), 'http://localhost');
      if (options.method === 'POST' && pathname === '/api/admin/articles/fixture-0/force-live' && delayedAction) {
        return delayedAction.promise.then(() => response({ force_live: true, message: 'Inert completed action' }));
      }
      if (options.method && options.method !== 'GET') { unexpected.push(options.method); throw new Error('Mutation forbidden'); }
      if (pathname === '/api/admin/verify') return response({ success: true });
      if (pathname === '/api/admin/stats') return response({ articles: { total: inventory.length, by_category: {} } });
      if (pathname === '/api/admin/subscribers') return response({ subscribers: [] });
      if (pathname === '/api/admin/jobs') return response({ jobs: [] });
      if (pathname === '/api/jobs/meta/options') return response({ locations: [], categories: [], job_types: [] });
      if (pathname === '/api/admin/articles') {
        const query = searchParams.get('search') || '', skip = Number(searchParams.get('skip') || 0), limit = Number(searchParams.get('limit'));
        const read = { query, skip, limit }; reads.push(read);
        const selected = inventory.filter(a => a.title.toLowerCase().includes(query.toLowerCase()));
        const body = { articles: selected.slice(skip, skip + limit), total: selected.length };
        return hold?.(read, body) || response(body);
      }
      unexpected.push(pathname); throw new Error('Unexpected fixture read');
    });
  });

  afterEach(() => {
    act(() => root.unmount()); container.remove(); localStorage.clear();
    global.fetch = original.fetch; AbortSignal.timeout = original.abort;
    global.ResizeObserver = original.resize; HTMLElement.prototype.scrollIntoView = original.scroll;
    jest.restoreAllMocks(); jest.useRealTimers(); delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    expect(unexpected).toEqual([]);
    expect(reads.every(read => read.limit === 50)).toBe(true);
  });

  test('accumulates all pages in server order without duplicate reads after debounce', async () => {
    await render();
    await click(button('Load More Articles')); await tick(1000);
    expect(rowIds()).toEqual(expected(inventory.slice(0, 100)));
    await click(button('Load More Articles')); await tick(1000);
    expect(rowIds()).toEqual(expected(inventory));
    expect(new Set(rowIds()).size).toBe(121);
    expect(reads.map(r => r.skip)).toEqual([0, 50, 100]);
    expect(button('Load More Articles')).toBeUndefined();
  });

  test('a genuine search resets page zero, paginates its own results, then clearing restores page zero', async () => {
    await render(); await click(button('Load More Articles')); await tick();
    await search('Finance');
    expect(button('Load More Articles').disabled).toBe(true);
    await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(0, 50)));
    await click(button('Load More Articles')); await tick(1000);
    expect(rowIds()).toEqual(expected(inventory.slice(0, 61)));
    expect(reads.at(-1)).toEqual({ query: 'Finance', skip: 50, limit: 50 });
    await search(''); await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(0, 50)));
    expect(reads.at(-1)).toEqual({ query: '', skip: 0, limit: 50 });
    await click(button('Load More Articles')); await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(0, 100)));
  });

  test('equivalent trimmed search text retains accumulated pages without another query', async () => {
    await render(); await search('Finance'); await tick();
    await click(button('Load More Articles')); await tick();
    const count = reads.length;
    await search('  Finance  '); await tick(1000);
    expect(reads).toHaveLength(count);
    expect(rowIds()).toEqual(expected(inventory.slice(0, 61)));
  });

  test('a slower earlier search cannot replace a newer completed search', async () => {
    await render(); const old = deferred();
    hold = (read, body) => read.query === 'Finance' ? old.promise.then(() => response(body)) : null;
    await search('Finance'); await tick();
    await search('Local'); await tick();
    const latest = rowIds(); expect(latest).toEqual(expected(inventory.slice(61, 111)));
    await act(async () => old.resolve()); await flush(); await tick(1000);
    expect(rowIds()).toEqual(latest);
    await click(button('Load More Articles')); await tick();
    expect(reads.at(-1).query).toBe('Local');
    expect(rowIds()).toEqual(expected(inventory.slice(61)));
  });

  test('a response awaiting JSON is ignored if the search changes during decoding', async () => {
    await render(); const json = deferred();
    hold = (read, body) => read.query === 'Finance' ? { ok: true, status: 200, json: () => json.promise.then(() => body) } : null;
    await search('Finance'); await tick(); await search('Local'); await tick();
    const latest = rowIds();
    await act(async () => json.resolve()); await flush();
    expect(rowIds()).toEqual(latest);
  });

  test('clearing an in-flight search invalidates it before or after the debounce', async () => {
    await render(); const old = deferred();
    hold = (read, body) => read.query === 'Local' ? old.promise.then(() => response(body)) : null;
    await search('Local'); await tick(); await search('');
    const originalRows = rowIds();
    await act(async () => old.resolve()); await flush();
    expect(rowIds()).toEqual(originalRows);
    await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(0, 50)));
    expect(reads.at(-1).query).toBe('');
  });

  test('an old Load More response cannot append into a new search or change its next offset', async () => {
    await render(); const old = deferred();
    hold = (read, body) => !read.query && read.skip === 50 ? old.promise.then(() => response(body)) : null;
    await click(button('Load More Articles')); await search('Local'); await tick();
    await act(async () => old.resolve()); await flush();
    expect(rowIds()).toEqual(expected(inventory.slice(61, 111)));
    await click(button('Load More Articles')); await tick();
    expect(reads.at(-1)).toEqual({ query: 'Local', skip: 50, limit: 50 });
    expect(rowIds()).toEqual(expected(inventory.slice(61)));
  });

  test('a pending search cannot append page one to old rows, and loaded category filters do not request another page', async () => {
    await render(); const count = reads.length;
    await search('Local'); await click(button('Load More Articles'));
    expect(reads).toHaveLength(count);
    await tick();
    await click(button('Local (50)'));
    expect(rowIds()).toEqual(expected(inventory.slice(61, 111)));
    await click(button('Legacy / Other (0)')); expect(rowIds()).toEqual([]);
    await click(button('All (50)'));
    expect(rowIds()).toEqual(expected(inventory.slice(61, 111)));
    expect(reads).toHaveLength(count + 1);
  });

  test('Refresh settles the current pending search even when row count and page stay unchanged', async () => {
    await render(); const old = deferred(); let first = true;
    hold = (read, body) => {
      if (read.query !== 'Finance' || !first) return null;
      first = false; return old.promise.then(() => response(body));
    };
    await search('Finance'); await tick();
    expect(button('Load More Articles').disabled).toBe(true);
    await click(button('Refresh'));
    expect(reads.at(-1)).toEqual({ query: 'Finance', skip: 0, limit: 50 });
    expect(rowIds()).toEqual(expected(inventory.slice(0, 50)));
    expect(button('Load More Articles').disabled).toBe(false);
    await act(async () => old.resolve()); await flush(); await tick();
    await click(button('Load More Articles')); await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(0, 61)));
    expect(reads.at(-1)).toEqual({ query: 'Finance', skip: 50, limit: 50 });
  });

  test('Refresh retains a completed search identity before subsequent pagination', async () => {
    await render(); await search('Local'); await tick();
    await click(button('Refresh'));
    expect(reads.at(-1)).toEqual({ query: 'Local', skip: 0, limit: 50 });
    expect(rowIds()).toEqual(expected(inventory.slice(61, 111)));
    await click(button('Load More Articles')); await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(61)));
    expect(reads.at(-1)).toEqual({ query: 'Local', skip: 50, limit: 50 });
  });

  test('an existing delayed action refreshes the latest search instead of its captured old query', async () => {
    await render(); await search('Finance'); await tick();
    delayedAction = deferred();
    const more = container.querySelector('[data-testid="article-row-more-fixture-0"]');
    await act(async () => more.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })));
    await flush();
    await click(document.querySelector('[role="menuitem"][title="Force show on homepage"]'));
    await search('Local'); await tick();
    expect(rowIds()).toEqual(expected(inventory.slice(61, 111)));
    await act(async () => delayedAction.resolve()); await flush(); await tick();
    expect(container.querySelector('[data-testid="admin-article-search"]').value).toBe('Local');
    expect(reads.at(-1)).toEqual({ query: 'Local', skip: 0, limit: 50 });
    expect(rowIds()).toEqual(expected(inventory.slice(61, 111)));
    expect(button('Load More Articles').disabled).toBe(false);
    expect(global.fetch.mock.calls.filter(([, options]) => options?.method === 'POST')).toHaveLength(1);
  });
});
