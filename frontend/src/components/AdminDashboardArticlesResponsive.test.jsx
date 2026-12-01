import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import AdminDashboard from './AdminDashboard';


jest.mock('@/lib/utils', () => ({
  cn: (...values) => values.filter(Boolean).join(' '),
}), { virtual: true });

jest.mock('@/components/ui/button', () => ({
  buttonVariants: () => '',
}), { virtual: true });

jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => ({ article }) => article
  ? <div data-testid="social-test-dialog" data-article-id={article.id} /> : null);


const response = (body) => ({
  ok: true,
  status: 200,
  json: async () => body,
  text: async () => JSON.stringify(body),
});

const article = {
  id: 'responsive-public-article-id',
  _id: 'responsive-public-article-id',
  mongo_id: '64b7f9d4aabbccddeeff0011',
  title: 'A long public article title that must retain the available card width',
  summary: 'Public article preview',
  content: 'Public article content',
  category: 'VeryLongCategoryNameThatMustStayInsideTheArticleCard',
  publishedDate: '2026-08-02T09:00:00Z',
  image: 'https://example.com/article-image.jpg',
  ai_review_risk_level: 'medium',
  ai_review_recommended_action: 'a deliberately long recommendation that must wrap inside the card',
  ai_review_result: { editor_notes: 'Review this article before making further changes.' },
  view_count: 24,
  author: 'Cheshire Today',
  source: 'Verified source',
  source_url: 'https://example.com/source',
  tags: [],
  featured: false,
  scope: 'cheshire',
};

const flush = async () => {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
};


describe('Admin Articles responsive rows', () => {
  let container;
  let root;
  let originalAbortTimeout;
  let originalFetch;
  let originalResizeObserver;
  let originalConsoleLog;
  let originalScrollIntoView;
  let inventory;
  let mutation;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    originalAbortTimeout = AbortSignal.timeout;
    originalFetch = global.fetch;
    originalResizeObserver = global.ResizeObserver;
    originalConsoleLog = console.log;
    originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = jest.fn();
    inventory = [article];
    mutation = null;
    AbortSignal.timeout = jest.fn(() => undefined);
    global.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    console.log = jest.fn();
    localStorage.setItem('cheshire_admin_token', 'test-admin-token');
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    global.fetch = jest.fn(async (url, options = {}) => {
      const path = String(url);
      if (options.method && options.method !== 'GET') {
        if (!mutation) throw new Error('Unexpected synthetic mutation');
        return mutation(path, options);
      }
      if (path.includes('/api/admin/articles/manual-review')) {
        return response({ articles: [], total: 0 });
      }
      if (path.includes('/api/admin/articles/archived')) {
        return response({ articles: [], total: 0 });
      }
      if (path.includes('/api/admin/archive/stats')) return response({});
      if (path.includes('/api/admin/verify')) return response({ success: true });
      if (path.includes('/api/admin/stats')) return response({ articles: { by_category: {} } });
      if (path.includes('/api/admin/subscribers')) return response({ subscribers: [] });
      if (/\/api\/admin\/articles(?:\?|$)/.test(path)) {
        return response({ articles: inventory, total: inventory.length });
      }
      if (path.includes('/api/admin/jobs')) return response({ jobs: [] });
      if (path.includes('/api/jobs/meta/options')) {
        return response({ locations: [], categories: [], job_types: [] });
      }
      expect(options.method || 'GET').toBe('GET');
      return response({});
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    localStorage.clear();
    AbortSignal.timeout = originalAbortTimeout;
    global.fetch = originalFetch;
    global.ResizeObserver = originalResizeObserver;
    console.log = originalConsoleLog;
    HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    jest.restoreAllMocks();
  });

  const renderArticles = async () => {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />));
    await flush();
    await act(async () => container.querySelector('[data-testid="tab-articles"]').click());
    await flush();
  };

  const settleFocus = async () => act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
  const key = async (target, value) => {
    expect(target).not.toBeNull();
    await act(async () => target.dispatchEvent(new KeyboardEvent('keydown', {
      key: value, bubbles: true, cancelable: true,
    })));
    await flush();
    await settleFocus();
  };
  const openMenu = async (id = article.id, value = 'ArrowDown') => {
    const trigger = container.querySelector(`[data-testid="article-row-more-${id}"]`);
    expect(trigger).not.toBeNull();
    trigger.focus();
    await key(trigger, value);
    const menu = document.querySelector('[role="menu"]');
    expect(menu).not.toBeNull();
    return { trigger, menu };
  };
  const click = async element => {
    expect(element).not.toBeNull();
    await act(async () => element.click());
    await flush();
    await settleFocus();
  };
  const dialogButton = label => Array.from(document.querySelector('[role="dialog"]').querySelectorAll('button'))
    .find(button => button.textContent.trim() === label);
  const mutations = () => global.fetch.mock.calls.filter(([, options]) => options?.method && options.method !== 'GET');

  test('contains the real article metadata and actions in a mobile-safe card', async () => {
    await renderArticles();

    const row = container.querySelector(`[data-testid="article-row-${article.id}"]`);
    const image = row.querySelector(`[data-testid="article-row-image-${article.id}"]`);
    const content = row.querySelector(`[data-testid="article-row-content-${article.id}"]`);
    const title = row.querySelector(`[data-testid="article-row-title-${article.id}"]`);
    const category = row.querySelector(`[data-testid="article-row-category-${article.id}"]`);
    const aiStatus = row.querySelector(`[data-testid="article-row-ai-status-${article.id}"]`);
    const actions = row.querySelector(`[data-testid="article-row-actions-${article.id}"]`);

    expect(row).not.toBeNull();
    expect(row.className).toContain('grid');
    expect(row.className).toContain('w-full');
    expect(row.className).toContain('min-w-0');
    expect(row.className).toContain('max-w-full');
    expect(row.className).toContain('grid-cols-[auto_4rem_minmax(0,1fr)]');
    expect(row.className).toContain('overflow-hidden');

    expect(image.className).toContain('h-16');
    expect(image.className).toContain('w-16');
    expect(image.className).toContain('shrink-0');
    expect(image.className).not.toContain('w-full');
    expect(content.className).toContain('min-w-0');
    expect(content.textContent).toContain(article.title);
    expect(content.textContent).toContain(article.category);
    expect(content.textContent).toContain(article.ai_review_recommended_action);
    expect(title.textContent).toBe(article.title);
    expect(title.className).toContain('min-w-0');
    expect(title.className).toContain('break-words');
    expect(title.className).toContain('line-clamp-2');
    expect(title.className).toContain('sm:line-clamp-1');

    expect(category.textContent).toBe(article.category);
    expect(category.className).toContain('max-w-full');
    expect(category.className).toContain('whitespace-normal');
    expect(category.className).toContain('break-words');

    expect(aiStatus.className).toContain('min-w-0');
    expect(aiStatus.className).toContain('max-w-full');
    expect(aiStatus.className).toContain('whitespace-normal');
    expect(aiStatus.className).toContain('break-words');

    expect(actions.parentElement).toBe(row);
    expect(actions.className).toContain('col-span-full');
    expect(actions.className).toContain('grid-cols-3');
    expect(actions.className).toContain('w-full');
    expect(actions.className).toContain('min-w-0');
    expect(actions.className).toContain('sm:flex');
    expect(actions.className).toContain('sm:w-auto');

    const actionTitles = Array.from(actions.querySelectorAll('button'))
      .map((button) => button.getAttribute('title'));
    expect(actionTitles).toEqual([
      'Edit article',
      'Social Publishing',
      'More article actions',
    ]);
    expect(Array.from(actions.querySelectorAll('button')).map(button => button.textContent.trim()))
      .toEqual(['Edit', 'Social', 'More']);
    actions.querySelectorAll('button').forEach((button) => {
      expect(button.className).toContain('min-h-11');
      expect(button.className).toContain('w-full');
      expect(button.className).toContain('sm:min-h-0');
      expect(button.className).toContain('sm:w-auto');
    });

    const beforeMenu = global.fetch.mock.calls.length;
    await act(async () => actions.querySelector('[aria-haspopup="menu"]')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })));
    await flush();
    const menu = document.querySelector('[role="menu"]');
    expect(menu).not.toBeNull();
    expect(row.contains(menu)).toBe(false); // Existing portal escapes the clipped row.
    expect(Array.from(menu.querySelectorAll('[role="menuitem"]')).map(item => item.getAttribute('title')))
      .toEqual(['Check with ChatGPT', 'Force show on homepage', 'Send article to Manual Review', 'Archive article']);
    menu.querySelectorAll('[role="menuitem"]').forEach(item => {
      expect(item.className).toContain('min-h-11');
      expect(item.className).toContain('whitespace-normal');
    });
    expect(menu.className).toContain('max-w-[calc(100vw-2rem)]');
    expect(menu.textContent).toContain('Changes public visibility');
    expect(global.fetch).toHaveBeenCalledTimes(beforeMenu);

    expect(global.fetch.mock.calls.every(([, options]) => (
      !options?.method || options.method === 'GET'
    ))).toBe(true);
  });

  test('restores the previous horizontal row contract at the sm breakpoint', async () => {
    await renderArticles();

    const row = container.querySelector(`[data-testid="article-row-${article.id}"]`);
    const content = row.querySelector(`[data-testid="article-row-content-${article.id}"]`);
    const title = row.querySelector(`[data-testid="article-row-title-${article.id}"]`);
    const actions = row.querySelector(`[data-testid="article-row-actions-${article.id}"]`);

    expect(row.className).toContain('sm:flex');
    expect(row.className).toContain('sm:items-center');
    expect(row.className).toContain('sm:gap-4');
    expect(content.className).toContain('sm:flex-1');
    expect(title.className).toContain('sm:line-clamp-1');
    expect(actions.className).toContain('sm:flex');
    expect(actions.className).toContain('sm:items-center');
  });

  test.each(['Enter', ' ', 'ArrowDown'])('%s opens the correct row menu without requesting data', async value => {
    await renderArticles();
    const boundary = global.fetch.mock.calls.length;
    const { trigger, menu } = await openMenu(article.id, value);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.getAttribute('aria-label')).toBe(`More actions for ${article.title}`);
    expect(document.activeElement.getAttribute('title')).toBe('Check with ChatGPT');
    await key(document.activeElement, 'ArrowDown');
    expect(document.activeElement.getAttribute('title')).toBe('Force show on homepage');
    await key(document.activeElement, 'End');
    expect(document.activeElement.getAttribute('title')).toBe('Archive article');
    await key(document.activeElement, 'Home');
    expect(document.activeElement.getAttribute('title')).toBe('Check with ChatGPT');
    await key(document.activeElement, 'Escape');
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(global.fetch).toHaveBeenCalledTimes(boundary);
  });

  test('outside dismissal and workspace navigation close More without an operation', async () => {
    await renderArticles();
    const boundary = global.fetch.mock.calls.length;
    await openMenu();
    await act(async () => document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 })));
    await settleFocus();
    expect(document.querySelector('[role="menu"]')).toBeNull();
    await openMenu();
    await click(container.querySelector('[data-testid="tab-overview"]'));
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(boundary);
  });

  test('Edit and Social retain the selected article and make no management request', async () => {
    await renderArticles();
    const boundary = global.fetch.mock.calls.length;
    await click(container.querySelector(`[data-testid="social-publishing-${article.mongo_id}"]`));
    expect(container.querySelector('[data-testid="social-test-dialog"]').getAttribute('data-article-id')).toBe(article.id);
    await click(container.querySelector(`[data-testid="edit-article-${article.id}"]`));
    expect(document.querySelector('[role="dialog"]').textContent).toContain('Edit Article');
    expect(Array.from(document.querySelectorAll('[role="dialog"] input')).some(input => input.value === article.title)).toBe(true);
    expect(global.fetch).toHaveBeenCalledTimes(boundary);
  });

  test('legacy articles without canonical Mongo identity retain Edit and More, not a new Social path', async () => {
    inventory = [{ ...article, mongo_id: null }];
    await renderArticles();
    const actions = container.querySelector(`[data-testid="article-row-actions-${article.id}"]`);
    expect(actions.className).toContain('grid-cols-2');
    expect(Array.from(actions.querySelectorAll('button')).map(button => button.textContent.trim())).toEqual(['Edit', 'More']);
    expect(actions.querySelector('[title="Social Publishing"]')).toBeNull();
  });

  test('saved ChatGPT review keeps document identity and executes exactly once, never rewrite-draft', async () => {
    inventory = [{ ...article, _id: 'distinct-document-id' }];
    mutation = jest.fn(async () => response({ success: true, review: { risk_level: 'low', editor_notes: 'Inert saved review.' } }));
    await renderArticles();
    const { menu } = await openMenu();
    await key(menu.querySelector('[title="Check with ChatGPT"]'), 'Enter');
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(mutations()).toHaveLength(1);
    expect(mutations()[0][0]).toContain('/api/admin/articles/distinct-document-id/ai-review');
    expect(mutations()[0][1].method).toBe('POST');
    expect(mutations().some(([url]) => String(url).includes('rewrite-draft'))).toBe(false);
  });

  test('Force show preserves public article identity and single existing activation', async () => {
    mutation = jest.fn(async () => response({ success: true }));
    await renderArticles();
    const { menu } = await openMenu();
    await click(menu.querySelector('[title="Force show on homepage"]'));
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(mutations()).toHaveLength(1);
    expect(mutations()[0][0]).toContain(`/api/admin/articles/${article.id}/force-live`);
    expect(mutations()[0][1].method).toBe('POST');
  });

  test.each([
    ['Send article to Manual Review', 'Send Article to Manual Review', 'Send to Manual Review', `/api/admin/articles/${article.mongo_id}/move-to-manual-review`, 'POST'],
    ['Archive article', 'Archive Article', 'Archive Article', `/api/articles/${article.id}`, 'DELETE'],
  ])('%s retains identity and confirmation before its existing operation', async (title, heading, confirm, endpoint, method) => {
    mutation = jest.fn(async () => response({ success: true }));
    await renderArticles();
    let opened = await openMenu();
    await click(opened.menu.querySelector(`[title="${title}"]`));
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.querySelector('[role="dialog"]').textContent).toContain(heading);
    expect(document.querySelector('[role="dialog"]').textContent).toContain(article.title);
    expect(document.querySelector('[role="dialog"]').contains(document.activeElement)).toBe(true);
    expect(mutations()).toEqual([]);
    await click(dialogButton('Cancel'));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(mutations()).toEqual([]);
    expect(document.activeElement).toBe(opened.trigger);
    opened = await openMenu();
    await click(opened.menu.querySelector(`[title="${title}"]`));
    await click(dialogButton(confirm));
    expect(mutations()).toHaveLength(1);
    expect(mutations()[0][0]).toContain(endpoint);
    expect(mutations()[0][1].method).toBe(method);
  });

  test.each([
    ['Check with ChatGPT', null],
    ['Force show on homepage', null],
    ['Send article to Manual Review', 'Send to Manual Review'],
    ['Archive article', 'Archive Article'],
  ])('pending %s retains its disabled/spinner gate without disabling unrelated items', async (title, confirm) => {
    const id = article.mongo_id;
    inventory = [{ ...article, id, _id: id }];
    let resolve;
    mutation = () => new Promise(done => { resolve = done; });
    await renderArticles();
    let opened = await openMenu(id);
    await click(opened.menu.querySelector(`[title="${title}"]`));
    if (confirm) await click(dialogButton(confirm));
    opened = await openMenu(id);
    const pending = opened.menu.querySelector(`[title="${title}"]`);
    expect(pending.getAttribute('aria-disabled')).toBe('true');
    expect(pending.querySelector('.animate-spin')).not.toBeNull();
    const unrelated = Array.from(opened.menu.querySelectorAll('[role="menuitem"]'))
      .find(item => item.getAttribute('title') !== title);
    expect(unrelated.getAttribute('aria-disabled')).not.toBe('true');
    await click(pending);
    expect(mutations()).toHaveLength(1);
    await act(async () => resolve(response({ success: true, review: { risk_level: 'low' } })));
    await flush();
  });
});
