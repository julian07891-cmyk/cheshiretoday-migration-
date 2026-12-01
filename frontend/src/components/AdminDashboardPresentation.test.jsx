import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboard from './AdminDashboard';

jest.mock('@/lib/utils', () => ({ cn: (...values) => values.filter(Boolean).join(' ') }), { virtual: true });
jest.mock('@/components/ui/button', () => ({ buttonVariants: () => '' }), { virtual: true });
jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => () => null);

const response = (body) => ({ ok: true, status: 200, json: async () => body });
const reviewArticle = {
  id: 'review-fixture', title: 'Review fixture', content: 'Needs editorial review',
  category: 'Local News', tags: [], manual_review_reason: 'Requires editorial review',
};

describe('Admin Stage 1 presentation', () => {
  let container;
  let root;
  let frames;
  let scrollIntoView;
  let original;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    original = {
      fetch: global.fetch, timeout: AbortSignal.timeout,
      resizeObserver: global.ResizeObserver, frame: window.requestAnimationFrame,
      scroll: HTMLElement.prototype.scrollIntoView,
    };
    frames = [];
    scrollIntoView = jest.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    window.requestAnimationFrame = jest.fn(callback => { frames.push(callback); return frames.length; });
    AbortSignal.timeout = jest.fn(() => undefined);
    global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    jest.spyOn(console, 'log').mockImplementation(() => {});
    localStorage.setItem('cheshire_admin_token', 'test-admin-token');
    global.fetch = jest.fn(async (url, options = {}) => {
      if (options.method && options.method !== 'GET') throw new Error('Operational request forbidden in navigation checks');
      const path = String(url);
      if (path.includes('/admin/articles/manual-review')) return response({ articles: [reviewArticle], total: 1 });
      if (path.includes('/admin/articles/archived')) return response({ articles: [], total: 0 });
      if (path.includes('/admin/articles/stats')) return response({ active: 1, archived: 0, total: 1 });
      if (path.includes('/admin/analytics/summary')) return response({ success: true, period: 'week' });
      if (path.includes('/admin/verify')) return response({ success: true });
      if (path.includes('/admin/stats')) return response({ articles: { total: 1, by_category: { 'Local News': 1 } }, subscribers: { total: 0 } });
      if (path.includes('/admin/subscribers')) return response({ subscribers: [] });
      if (/\/admin\/articles(?:\?|$)/.test(path)) return response({ articles: [{ id: 'public-fixture', title: 'Published fixture', category: 'Local News', tags: [] }], total: 1 });
      if (path.includes('/admin/jobs')) return response({ jobs: [] });
      if (path.includes('/jobs/meta/options')) return response({ locations: [], categories: [], job_types: [] });
      throw new Error('Unexpected navigation request');
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    localStorage.clear();
    global.fetch = original.fetch;
    AbortSignal.timeout = original.timeout;
    global.ResizeObserver = original.resizeObserver;
    window.requestAnimationFrame = original.frame;
    if (original.scroll) HTMLElement.prototype.scrollIntoView = original.scroll;
    else delete HTMLElement.prototype.scrollIntoView;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    jest.restoreAllMocks();
  });

  const renderDashboard = async () => {
    await act(async () => {
      root.render(<AdminDashboard onBack={jest.fn()} />);
      await Promise.resolve();
      await Promise.resolve();
    });
  };
  const control = id => container.querySelector(`[data-testid="${id}"]`);
  const click = async id => act(async () => {
    control(id).click();
    await Promise.resolve();
    await Promise.resolve();
  });
  const paths = () => global.fetch.mock.calls.map(([url]) => new URL(String(url), 'http://localhost').pathname);

  test('places navigation before routine shortcuts, statistics and collapsed operations in DOM order', async () => {
    await renderDashboard();
    const nav = control('admin-navigation');
    const routine = control('admin-daily-management');
    const stats = control('admin-statistics');
    const advanced = control('admin-advanced-tools');
    expect(nav.tagName).toBe('NAV');
    expect(nav.getAttribute('aria-label')).toBe('Admin sections');
    for (const [first, next] of [[nav, routine], [routine, stats], [stats, advanced]]) {
      expect(first.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(advanced.querySelector('details').open).toBe(false);
    expect(control('admin-advanced-tools-toggle').tagName).toBe('SUMMARY');
    expect(routine.querySelectorAll('button')).toHaveLength(4);
    expect(routine.querySelector('.grid').className).toContain('grid-cols-1 sm:grid-cols-2 lg:grid-cols-4');
  });

  test('retains all eight original action controls inside the disclosure without triggering requests', async () => {
    await renderDashboard();
    const advanced = control('admin-advanced-tools');
    const ids = ['add-article-button', 'generate-articles-button', 'send-digest-button', 'post-to-twitter-button', 'cleanup-duplicates-button', 'fix-content-button', 'remove-products-button', 'sync-rss-button'];
    expect(advanced.querySelectorAll('button')).toHaveLength(8);
    ids.forEach(id => {
      expect(advanced.contains(control(id))).toBe(true);
      expect(control(id).className).toContain('min-h-12');
    });
    const before = global.fetch.mock.calls.length;
    await click('admin-advanced-tools-toggle');
    expect(advanced.querySelector('details').open).toBe(true);
    await click('admin-advanced-tools-toggle');
    expect(advanced.querySelector('details').open).toBe(false);
    expect(global.fetch).toHaveBeenCalledTimes(before);
  });

  test.each([
    ['articles', 'tab-articles', 'Published fixture'],
    ['newsletter', 'tab-subscribers', 'Manage newsletter subscribers'],
  ])('%s shortcut reuses the existing panel without additional requests', async (name, tab, text) => {
    await renderDashboard();
    const before = global.fetch.mock.calls.length;
    await click(`admin-shortcut-${name}`);
    expect(container.textContent).toContain(text);
    expect(control(tab)).toBeTruthy();
    expect(control('admin-daily-management')).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(before);
  });

  test('Analytics shortcut invokes only the existing summary loader', async () => {
    await renderDashboard();
    global.fetch.mockClear();
    await click('admin-shortcut-analytics');
    expect(paths()).toEqual(['/api/admin/analytics/summary']);
    expect(global.fetch.mock.calls[0][0]).toContain('period=week');
    expect(container.textContent).toContain('First-party performance');
  });

  test.each(['tab-archive', 'admin-shortcut-manual-review'])('%s retains the exact existing three-loader Archive entry', async id => {
    await renderDashboard();
    global.fetch.mockClear();
    await click(id);
    expect(paths()).toEqual(['/api/admin/articles/archived', '/api/admin/articles/manual-review', '/api/admin/articles/stats']);
    expect(global.fetch.mock.calls[0][0]).toContain('limit=20&skip=0');
    expect(global.fetch.mock.calls[1][0]).toContain('limit=100&skip=0');
    const section = container.querySelector('#admin-manual-review');
    expect(container.querySelectorAll('#admin-manual-review')).toHaveLength(1);
    expect(section.textContent).toContain('Review fixture');
    expect(section.textContent).toContain('Create OpenAI Draft');
    expect(section.getAttribute('aria-labelledby')).toBe('admin-manual-review-title');
    if (id === 'admin-shortcut-manual-review') {
      await act(async () => frames.splice(0).forEach(callback => callback()));
      expect(document.activeElement).toBe(section);
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    } else {
      await act(async () => frames.splice(0).forEach(callback => callback()));
      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(document.activeElement).not.toBe(section);
    }
  });

  test('leaving the workspace before the focus handoff safely cancels the visual jump', async () => {
    await renderDashboard();
    await click('admin-shortcut-manual-review');
    await click('tab-overview');
    await act(async () => frames.splice(0).forEach(callback => callback()));
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(control('admin-daily-management')).toBeTruthy();
  });

  test('waits for the existing reads to settle before focusing the queue, without delaying or adding requests', async () => {
    await renderDashboard();
    const normalFetch = global.fetch.getMockImplementation();
    let finishStats;
    global.fetch.mockImplementation((url, options) => String(url).endsWith('/admin/articles/stats')
      ? new Promise(resolve => { finishStats = () => resolve(response({ active: 1, archived: 0, total: 1 })); })
      : normalFetch(url, options));
    global.fetch.mockClear();
    await click('admin-shortcut-manual-review');
    expect(paths()).toEqual(['/api/admin/articles/archived', '/api/admin/articles/manual-review', '/api/admin/articles/stats']);
    await act(async () => frames.splice(0).forEach(callback => callback()));
    expect(scrollIntoView).not.toHaveBeenCalled();
    await act(async () => { finishStats(); await Promise.resolve(); await Promise.resolve(); });
    await act(async () => frames.splice(0).forEach(callback => callback()));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(container.querySelector('#admin-manual-review'));
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });

  test('a superseded Manual Review handoff cannot focus a later ordinary Archive entry', async () => {
    await renderDashboard();
    const normalFetch = global.fetch.getMockImplementation();
    let finishOriginalStats;
    let statsReads = 0;
    global.fetch.mockImplementation((url, options) => {
      if (String(url).endsWith('/admin/articles/stats') && ++statsReads === 1) {
        return new Promise(resolve => { finishOriginalStats = () => resolve(response({ active: 1, archived: 0, total: 1 })); });
      }
      return normalFetch(url, options);
    });
    global.fetch.mockClear();
    await click('admin-shortcut-manual-review');
    await click('tab-overview');
    await click('tab-archive');
    await act(async () => { finishOriginalStats(); await Promise.resolve(); await Promise.resolve(); });
    await act(async () => frames.splice(0).forEach(callback => callback()));
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(container.querySelector('#admin-manual-review'));
    expect(paths()).toEqual([
      '/api/admin/articles/archived', '/api/admin/articles/manual-review', '/api/admin/articles/stats',
      '/api/admin/articles/archived', '/api/admin/articles/manual-review', '/api/admin/articles/stats',
    ]);
  });

  test('opening an unsaved article editor remains available inside Advanced Tools', async () => {
    await renderDashboard();
    await click('admin-advanced-tools-toggle');
    const before = global.fetch.mock.calls.length;
    await click('add-article-button');
    expect(document.body.textContent).toContain('Add New Article');
    expect(global.fetch).toHaveBeenCalledTimes(before);
    const cancel = Array.from(document.body.querySelectorAll('button')).find(button => button.textContent === 'Cancel');
    await act(async () => cancel.click());
    expect(container.textContent).toContain('Daily management');
  });
});
