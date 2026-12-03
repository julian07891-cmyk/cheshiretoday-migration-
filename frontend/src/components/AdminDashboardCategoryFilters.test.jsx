import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboard from './AdminDashboard';

jest.mock('@/lib/utils', () => ({ cn: (...values) => values.filter(Boolean).join(' ') }), { virtual: true });
jest.mock('@/components/ui/button', () => ({ buttonVariants: () => '' }), { virtual: true });
jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => () => null);

const categories = {
  Local: ['Local News', 'Local'],
  UK: ['UK News', 'UK'],
  Business: ['Business', 'Economy', 'Economic'],
  Finance: ['Finance', 'Tax', 'Property', 'Property & Tax', 'Money'],
  'AI & Tech': ['AI & Tech', 'AI', 'Tech', 'Technology'],
};
const historical = ['Sports', 'Health', 'Education', 'World', 'Unexpected category', null, undefined, ''];
const values = [...Object.values(categories).flat(), ...historical];
const isCategory = (article, label) => label === 'All' || (label === 'Legacy / Other'
  ? !Object.values(categories).flat().includes(article.category)
  : categories[label].includes(article.category));
const response = body => ({ ok: true, status: 200, json: async () => body });

describe('Admin loaded-article category filters', () => {
  let root, container, inventory, reads, original;
  const flush = async () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
  const tick = async () => { await act(async () => jest.advanceTimersByTime(300)); await flush(); };
  const click = async node => { expect(node).toBeTruthy(); await act(async () => node.click()); await flush(); };
  const button = text => [...container.querySelectorAll('button')].find(n => n.textContent.trim() === text);
  const filters = () => container.querySelector('[aria-label="Filter loaded articles by category"]');
  const filter = label => [...filters().querySelectorAll('button')].find(n => n.textContent.startsWith(`${label} (`));
  const rows = () => [...container.querySelectorAll('[data-testid^="article-row-image-"]')]
    .map(n => n.dataset.testid.slice('article-row-image-'.length));
  const expected = (loaded, label) => loaded.filter(a => isCategory(a, label)).map(a => a.id);
  const selectionScope = () => container.querySelector('[data-testid="article-selection-scope"]').textContent;
  const cancelArchive = async (count) => {
    await click(button(`Archive Selected (${count})`));
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(dialog.textContent).toContain(`Archive ${count} Selected Articles`);
    expect(dialog.textContent).toContain(`Archive ${count} selected article(s)?`);
    expect(global.fetch.mock.calls.every(([, options]) => !options?.method || options.method === 'GET')).toBe(true);
    await click([...dialog.querySelectorAll('button')].find(n => n.textContent.trim() === 'Cancel'));
    expect(global.fetch.mock.calls.every(([, options]) => !options?.method || options.method === 'GET')).toBe(true);
  };
  const search = async value => {
    const input = container.querySelector('[data-testid="admin-article-search"]');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await tick();
  };

  beforeEach(() => {
    jest.useFakeTimers();
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    original = { fetch: global.fetch, abort: AbortSignal.timeout };
    AbortSignal.timeout = jest.fn(() => undefined);
    jest.spyOn(console, 'log').mockImplementation(() => {});
    localStorage.setItem('cheshire_admin_token', 'offline-fixture-not-a-credential');
    inventory = Array.from({ length: 123 }, (_, i) => ({
      id: `fixture-${i}`, title: `${i % 2 ? 'Town' : 'Planning'} report ${i}`,
      content: 'Inert category fixture.', tags: [],
      ...(values[i % values.length] === undefined ? {} : { category: values[i % values.length] }),
      publishedDate: new Date(Date.UTC(2026, 11, 3, 6) - i * 3600000).toISOString(),
    }));
    reads = [];
    global.fetch = jest.fn(async (input, options = {}) => {
      if (options.method && options.method !== 'GET') throw new Error('Category fixture forbids mutations');
      const { pathname, searchParams } = new URL(String(input), 'http://localhost');
      if (pathname === '/api/admin/verify') return response({ success: true });
      if (pathname === '/api/admin/stats') return response({ articles: { total: 9999, by_category: {} } });
      if (pathname === '/api/admin/subscribers') return response({ subscribers: [] });
      if (pathname === '/api/admin/jobs') return response({ jobs: [] });
      if (pathname === '/api/jobs/meta/options') return response({ locations: [], categories: [], job_types: [] });
      if (pathname === '/api/admin/articles') {
        const search = searchParams.get('search') || '';
        const skip = Number(searchParams.get('skip') || 0), limit = Number(searchParams.get('limit'));
        reads.push({ search, skip, limit });
        const selected = inventory.filter(a => a.title.toLowerCase().includes(search.toLowerCase()));
        return response({ articles: selected.slice(skip, skip + limit), total: selected.length });
      }
      throw new Error(`Unexpected fixture read: ${pathname}`);
    });
    container = document.createElement('div'); document.body.appendChild(container); root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount()); container.remove(); localStorage.removeItem('cheshire_admin_token');
    global.fetch = original.fetch; AbortSignal.timeout = original.abort;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    jest.useRealTimers(); jest.restoreAllMocks();
  });

  const render = async () => {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />)); await flush();
    await click(container.querySelector('[data-testid="tab-articles"]')); await tick();
  };

  test('all five alias groups and Legacy / Other partition loaded records without changing categories or requests', async () => {
    const before = JSON.stringify(inventory);
    await render(); const initialReads = reads.length, loaded = inventory.slice(0, 50);
    const labels = ['All', ...Object.keys(categories), 'Legacy / Other'];
    expect([...filters().querySelectorAll('button')].map(n => n.textContent))
      .toEqual(labels.map(label => `${label} (${expected(loaded, label).length})`));
    expect(container.querySelector('#admin-category-count-scope').textContent)
      .toContain('loaded articles, not database totals');
    expect(filters().getAttribute('aria-describedby')).toBe('admin-category-count-scope');
    expect(filters().className).toContain('flex-wrap');
    let partitionCount = 0;
    for (const label of labels) {
      await click(filter(label));
      expect(rows()).toEqual(expected(loaded, label));
      expect(filter(label).getAttribute('aria-pressed')).toBe('true');
      expect(filters().querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
      if (label !== 'All') partitionCount += rows().length;
    }
    expect(partitionCount).toBe(50);
    expect(reads).toHaveLength(initialReads);
    expect(JSON.stringify(inventory)).toBe(before);
    for (const value of historical) {
      const record = loaded.find(a => a.category === value);
      expect(record).toBeDefined();
      expect(rows()).toContain(record.id);
    }
  });

  test('filtered Load More retains expanded ordered pages and switching filters never resets pagination', async () => {
    await render(); await click(filter('Finance'));
    await click(button('Load More Articles')); await tick();
    expect(rows()).toEqual(expected(inventory.slice(0, 100), 'Finance'));
    expect(filter('All').textContent).toBe('All (100)');
    const loadedReads = reads.length;
    for (const label of ['Local', 'AI & Tech', 'Legacy / Other', 'Finance']) {
      await click(filter(label)); await tick();
      expect(rows()).toEqual(expected(inventory.slice(0, 100), label));
    }
    expect(reads).toHaveLength(loadedReads);
    await click(button('Load More Articles')); await tick();
    expect(rows()).toEqual(expected(inventory, 'Finance'));
    expect(filter('All').textContent).toBe('All (123)');
    expect(reads).toEqual([0, 50, 100].map(skip => ({ search: '', skip, limit: 50 })));
    expect(button('Load More Articles')).toBeUndefined();
  });

  test('category filtering composes with server search, pagination, Refresh and clearing', async () => {
    await render(); await click(filter('Finance')); await search('Planning');
    const searched = inventory.filter(a => a.title.includes('Planning'));
    expect(rows()).toEqual(expected(searched.slice(0, 50), 'Finance'));
    expect(reads.at(-1)).toEqual({ search: 'Planning', skip: 0, limit: 50 });
    await click(button('Load More Articles')); await tick();
    expect(rows()).toEqual(expected(searched, 'Finance'));
    expect(reads.at(-1)).toEqual({ search: 'Planning', skip: 50, limit: 50 });
    await click(button('Refresh')); await tick();
    expect(container.querySelector('[data-testid="admin-article-search"]').value).toBe('Planning');
    expect(filter('Finance').getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toEqual(expected(searched.slice(0, 50), 'Finance'));
    expect(reads.at(-1)).toEqual({ search: 'Planning', skip: 0, limit: 50 });
    await search('');
    expect(rows()).toEqual(expected(inventory.slice(0, 50), 'Finance'));
    expect(reads.at(-1)).toEqual({ search: '', skip: 0, limit: 50 });
    expect(reads.every(r => r.limit === 50)).toBe(true);
    expect(global.fetch.mock.calls.every(([, options]) => !options?.method || options.method === 'GET')).toBe(true);
  });

  test('existing selected article identity survives category changes and additional pages', async () => {
    await render(); await click(filter('Finance'));
    const selected = inventory.find(a => a.category === 'Finance');
    const row = () => container.querySelector(`[data-testid="article-row-${selected.id}"]`);
    await click(row().querySelector('button'));
    expect(button('Archive Selected (1)')).toBeTruthy();
    await click(filter('Local')); await click(filter('All'));
    await click(button('Load More Articles')); await tick();
    await click(filter('Finance'));
    expect(row().className).toContain('bg-emerald-50');
    expect(button('Archive Selected (1)')).toBeTruthy();
  });

  test('empty search results keep every filter reachable with honest zero loaded counts', async () => {
    await render(); await search('no-such-fixture');
    expect(rows()).toEqual([]);
    for (const node of filters().querySelectorAll('button')) {
      expect(node.textContent).toMatch(/\(0\)$/);
      expect(node.disabled).toBe(false);
    }
    expect(filters().textContent).not.toContain('9999');
    await click(filter('Legacy / Other'));
    expect(rows()).toEqual([]);
    expect(reads).toHaveLength(2);
  });

  test('filtered Select All explicitly selects all loaded IDs and confirms their full count without a request on cancel', async () => {
    await render(); await click(filter('Finance'));
    expect(rows()).toHaveLength(10);
    expect(selectionScope()).toContain('Selected: 0 total; 0 visible.');
    expect(selectionScope()).toContain('every loaded article, not just the visible articles');
    await click(button('Select all loaded (50)'));
    expect(selectionScope()).toContain('Selected: 50 total; 10 visible.');
    expect(selectionScope()).toContain('40 hidden by the category filter.');
    expect(selectionScope()).not.toContain('outside the loaded results');
    expect(selectionScope()).toContain('Archive Selected applies to the full selection');
    expect(button('Clear selection (50)')).toBeTruthy();
    await cancelArchive(50);
    expect(selectionScope()).toContain('Selected: 50 total; 10 visible.');
    await click(filter('All'));
    expect(rows()).toHaveLength(50);
    for (const id of rows()) expect(container.querySelector(`[data-testid="article-row-${id}"]`).className).toContain('bg-emerald-50');
    expect(selectionScope()).toContain('Selected: 50 total; 50 visible.');
    expect(selectionScope()).not.toContain('hidden by the category filter');
  });

  test('retained selection distinguishes category-hidden and unloaded IDs after search and Refresh', async () => {
    await render(); await click(filter('Finance')); await click(button('Select all loaded (50)'));
    await search('Town');
    const selectedIds = new Set(inventory.slice(0, 50).map(a => a.id));
    const loaded = inventory.filter(a => a.title.includes('Town')).slice(0, 50);
    const selectedLoaded = loaded.filter(a => selectedIds.has(a.id));
    const visible = selectedLoaded.filter(a => isCategory(a, 'Finance')).length;
    expect(selectionScope()).toContain(`Selected: 50 total; ${visible} visible.`);
    expect(selectionScope()).toContain(`${selectedLoaded.length - visible} hidden by the category filter.`);
    expect(selectionScope()).toContain(`${50 - selectedLoaded.length} outside the loaded results.`);
    await click(button('Refresh')); await tick();
    expect(selectionScope()).toContain(`Selected: 50 total; ${visible} visible.`);
    expect(selectionScope()).toContain('25 outside the loaded results.');
    await cancelArchive(50);
    // Preserve the original size-equality clearing branch even when IDs differ.
    await click(button('Clear selection (50)'));
    expect(selectionScope()).toContain('Selected: 0 total; 0 visible.');
    expect(button('Archive Selected (50)')).toBeUndefined();
  });

  test('an entirely unloaded selection is not described as hidden by a category filter', async () => {
    await render(); await click(filter('Finance'));
    const selected = inventory.find(a => a.category === 'Finance');
    await click(container.querySelector(`[data-testid="article-row-${selected.id}"] button`));
    await search('Planning');
    expect(selectionScope()).toContain('Selected: 1 total; 0 visible.');
    expect(selectionScope()).toContain('1 outside the loaded results.');
    expect(selectionScope()).not.toContain('hidden by the category filter');
    await cancelArchive(1);
    expect(selectionScope()).toContain('Selected: 1 total; 0 visible.');
  });

  test('loading more keeps the old selection and selecting all loaded replaces it with the expanded set', async () => {
    await render(); await click(filter('Finance')); await click(button('Select all loaded (50)'));
    await click(button('Load More Articles')); await tick();
    expect(selectionScope()).toContain('Selected: 50 total; 10 visible.');
    expect(button('Select all loaded (100)')).toBeTruthy();
    await click(button('Select all loaded (100)'));
    expect(selectionScope()).toContain('Selected: 100 total; 20 visible.');
    expect(selectionScope()).toContain('80 hidden by the category filter.');
    expect(button('Clear selection (100)')).toBeTruthy();
    expect(reads.map(r => r.skip)).toEqual([0, 50]);
  });
});
