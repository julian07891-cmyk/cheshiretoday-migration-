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

describe('Admin presentation and grouped navigation', () => {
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
      if (path.includes('/admin/email-analytics')) return response({ success: true, summary: {}, by_type: {}, recent_sends: [] });
      if (path.includes('/admin/advertiser-leads')) return response({ leads: [] });
      if (path.includes('/admin/sponsored-placements')) return response({ placements: [] });
      if (path.includes('/admin/affiliates')) return response({ products: [{ id: 'fixture-product', name: 'Fixture product', price: 10, category: 'Business', active: true }], categories: ['Business'] });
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
    expect(global.fetch.mock.calls.filter(([, options]) => options?.method && options.method !== 'GET')).toEqual([]);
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

  test('places six clear management areas before the preserved overview shortcuts and statistics', async () => {
    await renderDashboard();
    const nav = control('admin-navigation');
    const routine = control('admin-daily-management');
    const stats = control('admin-statistics');
    expect(nav.tagName).toBe('NAV');
    expect(nav.getAttribute('aria-label')).toBe('Admin management areas');
    expect(Array.from(nav.querySelectorAll('button')).map(b => b.textContent.trim())).toEqual([
      'Overview', 'Editorial', 'Newsletter', 'Commercial', 'Analytics', 'Advanced Tools',
    ]);
    expect(nav.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    expect(control('tab-overview').getAttribute('aria-current')).toBe('page');
    expect(nav.querySelector('.grid').className).toContain('grid-cols-2 sm:grid-cols-3 xl:grid-cols-6');
    for (const [first, next] of [[nav, routine], [routine, stats]]) {
      expect(first.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(control('admin-advanced-tools')).toBeNull();
    expect(routine.querySelectorAll('button')).toHaveLength(4);
    expect(routine.querySelector('.grid').className).toContain('grid-cols-1 sm:grid-cols-2 lg:grid-cols-4');
  });

  test('keeps all eight original actions once, with seven operations in the collapsed Advanced disclosure', async () => {
    await renderDashboard();
    const before = global.fetch.mock.calls.length;
    expect(control('admin-editorial-navigation').hidden).toBe(true);
    expect(control('admin-editorial-navigation').contains(control('add-article-button'))).toBe(true);
    await click('section-advanced');
    const advanced = control('admin-advanced-tools');
    const ids = ['generate-articles-button', 'send-digest-button', 'post-to-twitter-button', 'cleanup-duplicates-button', 'fix-content-button', 'remove-products-button', 'sync-rss-button'];
    expect(advanced.querySelector('details').open).toBe(false);
    expect(control('admin-advanced-tools-toggle').tagName).toBe('SUMMARY');
    expect(advanced.querySelectorAll('button')).toHaveLength(7);
    ids.forEach(id => {
      expect(advanced.contains(control(id))).toBe(true);
      expect(container.querySelectorAll(`[data-testid="${id}"]`)).toHaveLength(1);
      expect(control(id).className).toContain('min-h-12');
    });
    expect(container.querySelectorAll('[data-testid="add-article-button"]')).toHaveLength(1);
    await click('admin-advanced-tools-toggle');
    expect(advanced.querySelector('details').open).toBe(true);
    await click('admin-advanced-tools-toggle');
    expect(advanced.querySelector('details').open).toBe(false);
    expect(global.fetch).toHaveBeenCalledTimes(before);
    expect(control('admin-statistics')).toBeNull();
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
    if (id === 'tab-archive') await click('tab-articles');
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
    expect(control('tab-articles').getAttribute('aria-current')).toBe('page');
    expect(control('admin-editorial-navigation').hidden).toBe(false);
    if (id === 'admin-shortcut-manual-review') {
      expect(control('tab-manual-review').getAttribute('aria-current')).toBe('page');
      await act(async () => frames.splice(0).forEach(callback => callback()));
      expect(document.activeElement).toBe(section);
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' });
    } else {
      expect(control('tab-archive').getAttribute('aria-current')).toBe('page');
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
    await click('tab-articles');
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

  test('opening an unsaved article editor remains available from Editorial, including Archive', async () => {
    await renderDashboard();
    await click('tab-articles');
    await click('tab-archive');
    const before = global.fetch.mock.calls.length;
    await click('add-article-button');
    expect(document.body.textContent).toContain('Add New Article');
    expect(global.fetch).toHaveBeenCalledTimes(before);
    const cancel = Array.from(document.body.querySelectorAll('button')).find(button => button.textContent === 'Cancel');
    await act(async () => cancel.click());
    expect(container.querySelector('#admin-manual-review')).not.toBeNull();
    expect(control('admin-editorial-navigation').hidden).toBe(false);
  });

  test('contextual navigation is hidden outside its area without display classes overriding native hiding', async () => {
    await renderDashboard();
    const cases = [
      ['tab-articles', 'admin-editorial-navigation'],
      ['tab-subscribers', 'admin-newsletter-navigation'],
      ['section-commercial', 'admin-commercial-navigation'],
      ['section-advanced', 'admin-advanced-navigation'],
    ];
    for (const [area, navId] of cases) {
      await click(area);
      expect(control(area).getAttribute('aria-current')).toBe('page');
      expect(control('admin-navigation').querySelectorAll('[aria-current="page"]')).toHaveLength(1);
      for (const [, otherNav] of cases) {
        const element = control(otherNav);
        expect(element.hidden).toBe(otherNav !== navId);
        expect(element.className).not.toMatch(/(^|\s)(?:\S*:)?(?:flex|grid|block|inline|inline-flex|inline-grid)(?:\s|$)/);
      }
      expect(control('admin-statistics')).toBeNull();
    }
    await click('tab-overview');
    expect(control('admin-statistics')).not.toBeNull();
    expect(control('admin-daily-management').querySelectorAll('button')).toHaveLength(4);
  });

  test('Commercial landing adds no requests and each commercial workspace keeps its existing loader policy', async () => {
    await renderDashboard();
    global.fetch.mockClear();
    await click('section-commercial');
    expect(control('admin-commercial-overview')).not.toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
    await click('tab-advertising');
    expect(paths()).toEqual(['/api/admin/advertiser-leads', '/api/admin/sponsored-placements']);
    expect(global.fetch.mock.calls[0][0]).toContain('limit=100');
    expect(control('tab-advertising').getAttribute('aria-current')).toBe('page');
    global.fetch.mockClear();
    await click('tab-affiliates');
    expect(paths()).toEqual(['/api/admin/affiliates']);
    expect(container.textContent).toContain('Fixture product');
    await click('tab-jobs');
    expect(paths()).toEqual(['/api/admin/affiliates']);
    expect(control('tab-jobs').getAttribute('aria-current')).toBe('page');
    await click('tab-affiliates');
    expect(paths()).toEqual(['/api/admin/affiliates']);
  });

  test('Newsletter analytics remains refresh-only and campaigns/tests retain their existing controls', async () => {
    await renderDashboard();
    global.fetch.mockClear();
    await click('tab-subscribers');
    await click('tab-email-analytics');
    expect(control('refresh-email-analytics')).not.toBeNull();
    expect(control('campaign-html-input')).toBeNull();
    expect(control('tab-email-analytics').getAttribute('aria-current')).toBe('page');
    expect(global.fetch).not.toHaveBeenCalled();
    await click('refresh-email-analytics');
    expect(paths()).toEqual(['/api/admin/email-analytics']);
    expect(global.fetch.mock.calls[0][0]).toContain('days=30');
    global.fetch.mockClear();
    await click('tab-digest');
    ['test-digest-email-input', 'send-test-digest-button', 'send-test-weekly-roundup-button', 'send-breaking-news-button', 'campaign-html-input', 'campaign-text-input', 'campaign-send-test-button', 'campaign-send-all-button'].forEach(id => expect(control(id)).not.toBeNull());
    expect(control('refresh-email-analytics')).toBeNull();
    expect(control('send-announcement-button')).toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('Advanced import and legacy views are reachable without running or refreshing an operation', async () => {
    await renderDashboard();
    global.fetch.mockClear();
    await click('section-advanced');
    await click('tab-newsimport');
    expect(container.textContent).toContain('Run News Import');
    expect(container.textContent).toContain('Recalculate Article Locations');
    expect(control('admin-advanced-tools')).toBeNull();
    expect(control('tab-newsimport').getAttribute('aria-current')).toBe('page');
    await click('tab-legacy-operations');
    expect(control('send-announcement-button')).not.toBeNull();
    expect(container.textContent).toContain('Send Site Update (Part 1) to All Subscribers');
    expect(container.textContent).toContain('Send Site Update (Part 2) to All Subscribers');
    expect(control('campaign-html-input')).toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
    await click('tab-advanced-controls');
    expect(control('admin-advanced-tools').querySelector('details').open).toBe(false);
  });

  test('Analytics retains the three existing period reports without a duplicate summary request', async () => {
    await renderDashboard();
    global.fetch.mockClear();
    await click('tab-analytics');
    expect(paths()).toEqual(['/api/admin/analytics/summary']);
    expect(global.fetch.mock.calls[0][0]).toContain('period=week');
    await click('analytics-period-today');
    await click('analytics-period-month');
    expect(global.fetch.mock.calls.map(([url]) => new URL(String(url), 'http://localhost').searchParams.get('period'))).toEqual(['week', 'today', 'month']);
    expect(control('tab-analytics').getAttribute('aria-current')).toBe('page');
  });
});
