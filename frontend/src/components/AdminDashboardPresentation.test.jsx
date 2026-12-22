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

  describe('Operational Activity on Overview', () => {
    const endpoint = '/api/admin/active-operations';
    const counters = {
      article_generation: 0, article_import: 0, article_maintenance: 0, daily_brief: 0,
      weekly_roundup: 0, manual_newsletter: 0, admin_ai: 0, provider_evidence: 0,
    };
    const snapshot = (overrides = {}) => ({
      status: 'known', reason: 'ok', scope: 'process_local', all_instances_covered: false,
      instance_id: 'synthetic-1', process_id: 123, coverage_version: 'active_operations_v1',
      coverage_age_seconds: 0, snapshot_at: new Date().toISOString(), active_counts: counters,
      ...overrides,
    });
    const panel = () => container.querySelector('[aria-labelledby="activity-title"]');
    const refresh = () => act(async () => panel().querySelector('button').click());
    const status = () => panel().querySelector('[role="status"] span').textContent;
    const values = () => Array.from(panel().querySelectorAll('dd'), el => el.textContent);
    const unknown = () => {
      expect(status()).toBe('UNKNOWN');
      expect(values()).toEqual(Array(8).fill('—'));
    };

    beforeEach(async () => {
      jest.useFakeTimers('modern');
      jest.setSystemTime(new Date('2026-12-21T21:00:00Z'));
      await renderDashboard();
    });
    afterEach(() => jest.useRealTimers());

    test('explicit authenticated GET only, UTC identity, expiry without polling and Overview scope', async () => {
      expect(paths()).not.toContain(endpoint);
      unknown();
      expect(panel().querySelectorAll('button')).toHaveLength(1);
      global.fetch.mockResolvedValueOnce(response(snapshot({
        snapshot_at: '2026-12-21T20:59:55.000123+00:00', coverage_age_seconds: 2,
      })));
      await refresh();
      expect(paths().filter(path => path === endpoint)).toHaveLength(1);
      const options = global.fetch.mock.calls.find(([url]) => String(url).endsWith(endpoint))[1];
      expect(options.headers).toEqual({ Authorization: 'Bearer test-admin-token' });
      expect(options.cache).toBe('no-store');
      expect(status()).toBe('INACTIVE');
      expect(values()).toEqual(Array(8).fill('0'));
      expect(panel().textContent).toContain('synthetic-1 · PID 123');
      expect(panel().textContent).toContain('2026-12-21 20:59:55 UTC');
      expect(panel().textContent).toContain('This process only');
      expect(panel().textContent).not.toContain('test-admin-token');
      act(() => jest.advanceTimersByTime(22999));
      expect(status()).toBe('INACTIVE');
      act(() => jest.advanceTimersByTime(1));
      unknown();
      expect(paths().filter(path => path === endpoint)).toHaveLength(1);
      await click('tab-articles');
      expect(panel()).toBeNull();
      await click('tab-overview');
      unknown();
    });

    test.each(Object.keys(counters))('shows ACTIVE for %s alone', async key => {
      const counts = { ...counters, [key]: 1 };
      global.fetch.mockResolvedValueOnce(response(snapshot({ active_counts: counts })));
      await refresh();
      expect(status()).toBe('ACTIVE');
      expect(values()).toEqual(Object.values(counts).map(String));
    });

    test('multiple active operations; clear prior results on navigation away from the page', async () => {
      const counts = { ...counters, admin_ai: 2, article_generation: 1 };
      global.fetch.mockResolvedValueOnce(response(snapshot({ active_counts: counts })));
      await refresh();
      expect(status()).toBe('ACTIVE');
      expect(values()).toEqual(Object.values(counts).map(String));
      act(() => window.dispatchEvent(new Event('pagehide')));
      unknown();
    });

    test.each([
      ['unknown', { status: 'unknown' }],
      ['failed coverage', { reason: 'incomplete_coverage' }],
      ['wrong version', { coverage_version: 'active_operations_v2' }],
      ['wrong scope', { scope: 'global' }],
      ['wrong topology', { all_instances_covered: true }],
      ['missing coverage age', { coverage_age_seconds: undefined }],
      ['invalid age', { coverage_age_seconds: -1 }],
      ['old coverage', { coverage_age_seconds: 30 }],
      ['old snapshot', { snapshot_at: '2026-12-21T20:59:29Z' }],
      ['future snapshot', { snapshot_at: '2026-12-21T21:00:02Z' }],
      ['invalid date', { snapshot_at: 'not a date' }],
      ['no zone', { snapshot_at: '2026-12-21T21:00:00' }],
      ['unknown instance', { instance_id: 'unknown' }],
      ['bad PID', { process_id: 0 }],
      ['missing counters', { active_counts: null }],
      ['partial counters', { active_counts: { admin_ai: 0 } }],
      ['extra counter', { active_counts: { ...counters, other: 0 } }],
      ['negative', { active_counts: { ...counters, provider_evidence: -1 } }],
      ['string', { active_counts: { ...counters, article_import: '0' } }],
      ['boolean', { active_counts: { ...counters, weekly_roundup: false } }],
      ['fractional', { active_counts: { ...counters, daily_brief: 0.5 } }],
    ])('fails closed: %s', async (_, fields) => {
      global.fetch.mockResolvedValueOnce(response(snapshot(fields)));
      await refresh();
      unknown();
    });

    test.each([
      ['authentication failure', async () => ({ status: 401 })],
      ['network failure', async () => { throw new Error('private details'); }],
      ['malformed response', async () => response(null)],
      ['JSON failure', async () => ({ status: 200, json: async () => { throw new Error('private details'); } })],
    ])('clears successful results after %s', async (_, fail) => {
      global.fetch.mockResolvedValueOnce(response(snapshot())).mockImplementationOnce(fail);
      await refresh();
      expect(status()).toBe('INACTIVE');
      await refresh();
      unknown();
      expect(panel().textContent).not.toContain('private details');
    });

    test('only the latest manual refresh can populate the panel, even if abort is ignored', async () => {
      let finish;
      global.fetch.mockResolvedValueOnce(response(snapshot()))
        .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
        .mockResolvedValueOnce(response(snapshot({ active_counts: { ...counters, daily_brief: 1 } })));
      await refresh();
      expect(status()).toBe('INACTIVE');
      await refresh();
      unknown();
      await refresh();
      expect(status()).toBe('ACTIVE');
      await act(async () => finish(response(snapshot())));
      expect(status()).toBe('ACTIVE');
      expect(values()[3]).toBe('1');
    });

    test('missing session clears the previous reading without sending an anonymous request', async () => {
      global.fetch.mockResolvedValueOnce(response(snapshot()));
      await refresh();
      expect(status()).toBe('INACTIVE');
      localStorage.removeItem('cheshire_admin_token');
      await refresh();
      unknown();
      expect(paths().filter(path => path === endpoint)).toHaveLength(1);
    });

    test('a session change in another tab invalidates the pending response', async () => {
      let finish;
      global.fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      await refresh();
      act(() => window.dispatchEvent(new StorageEvent('storage', { key: 'cheshire_admin_token' })));
      await act(async () => finish(response(snapshot())));
      unknown();
    });

    test('an outstanding refresh cannot repopulate a hidden page', async () => {
      let finish;
      global.fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      await refresh();
      jest.spyOn(document, 'hidden', 'get').mockReturnValue(true);
      act(() => document.dispatchEvent(new Event('visibilitychange')));
      await act(async () => finish(response(snapshot())));
      unknown();
    });

    test('elapsed request time consumes the remaining coverage window', async () => {
      let finish;
      global.fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      await refresh();
      act(() => jest.advanceTimersByTime(3000));
      await act(async () => finish(response(snapshot({ coverage_age_seconds: 28 }))));
      unknown();
    });

    test('window focus checks expiry even when timers were suspended', async () => {
      global.fetch.mockResolvedValueOnce(response(snapshot()));
      await refresh();
      expect(status()).toBe('INACTIVE');
      jest.setSystemTime(new Date('2026-12-21T21:05:00Z'));
      act(() => window.dispatchEvent(new Event('focus')));
      unknown();
    });

    test('timeout stays unknown after a late response and does not retry', async () => {
      let finish;
      global.fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
      await refresh();
      act(() => jest.advanceTimersByTime(10000));
      expect(panel().textContent).toContain('timed out');
      await act(async () => finish(response(snapshot())));
      unknown();
      expect(paths().filter(path => path === endpoint)).toHaveLength(1);
    });
  });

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
