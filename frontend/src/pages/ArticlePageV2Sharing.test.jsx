import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ArticleShareMenu from '../components/ArticleShareMenu';
import ArticlePageV2 from './ArticlePageV2';
import { loadPublicArticle } from '../services/articleViewTracking';
import { toast } from '../hooks/use-toast.js';

jest.mock('../hooks/use-toast.js', () => ({ toast: jest.fn() }));
jest.mock('react-helmet-async', () => ({ Helmet: ({ children }) => <>{children}</> }));
jest.mock('../services/articleViewTracking', () => ({ loadPublicArticle: jest.fn() }));
jest.mock('../components/NewsHeader', () => () => null);
jest.mock('../components/NewsFooter', () => () => null);
jest.mock('../components/FestiveTheme', () => () => null);
jest.mock('../components/RelatedArticles', () => () => null);
jest.mock('../components/SubscribeSection', () => () => null);
jest.mock('../components/JobsWidget', () => ({ SubscribeInlineBanner: () => null }));
jest.mock('../components/CompactArticleCard', () => () => null);
jest.mock('../components/homepage/TextHeadlineStrip', () => () => null);
jest.mock('../components/homepage/SectionHeader', () => () => null);
jest.mock('../components/monetisation/ContextualRecommendationCard', () => () => null);
jest.mock('../components/SponsoredPlacement', () => () => null);
jest.mock('../components/ui/toaster', () => ({ Toaster: () => null }));
jest.mock('../config/contextualRecommendations', () => ({
  normaliseContextualCategory: value => String(value || '').toLowerCase(),
  selectContextualRecommendation: () => null,
}));

const title = 'Cheshire homes & business: café £5? #local';
const url = 'https://cheshiretoday.co.uk/article/article-17/cheshire-local-investment';
let root, container, saved, navigatorDescriptors;
const setNavigator = (key, value) => Object.defineProperty(navigator, key, { configurable: true, value });
const settle = async () => act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
const key = async (target, value) => {
  expect(target).not.toBeNull();
  await act(async () => target.dispatchEvent(new KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true })));
  await settle();
};
const trigger = () => container.querySelector('button[aria-label="Share this article"]');
const menu = () => document.querySelector('[role="menu"]');
const items = () => Array.from(document.querySelectorAll('[role="menuitem"]'));
const item = label => items().find(n => (n.getAttribute('aria-label') || n.textContent).trim() === label);
const renderMenu = async (props = {}) => act(async () => root.render(<ArticleShareMenu title={title} url={url} {...props} />));
const open = async (value = 'ArrowDown') => {
  await act(async () => trigger().focus());
  await key(trigger(), value);
  expect(menu()).not.toBeNull();
};
const select = async label => {
  const target = item(label);
  expect(target).toBeTruthy();
  await act(async () => target.click());
  await settle();
};

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  saved = { resize: global.ResizeObserver, fetch: global.fetch, scroll: HTMLElement.prototype.scrollIntoView, publicUrl: process.env.REACT_APP_PUBLIC_URL };
  navigatorDescriptors = Object.fromEntries(['share', 'canShare', 'clipboard'].map(k => [k, Object.getOwnPropertyDescriptor(navigator, k)]));
  setNavigator('share', undefined);
  setNavigator('canShare', undefined);
  setNavigator('clipboard', { writeText: jest.fn().mockResolvedValue(undefined) });
  // Same scoped browser-layout stub as existing Admin Radix menu regressions.
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  HTMLElement.prototype.scrollIntoView = jest.fn();
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => [] }));
  jest.spyOn(console, 'log').mockImplementation(() => {});
  toast.mockReset();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  for (const [k, descriptor] of Object.entries(navigatorDescriptors)) {
    if (descriptor) Object.defineProperty(navigator, k, descriptor);
    else delete navigator[k];
  }
  global.ResizeObserver = saved.resize;
  global.fetch = saved.fetch;
  HTMLElement.prototype.scrollIntoView = saved.scroll;
  if (saved.publicUrl === undefined) delete process.env.REACT_APP_PUBLIC_URL;
  else process.env.REACT_APP_PUBLIC_URL = saved.publicUrl;
  jest.restoreAllMocks();
});

test('one compact trigger exposes explicit fallbacks when native sharing is unavailable', async () => {
  await renderMenu();
  expect(menu()).toBeNull();
  expect(container.textContent).toBe('Share');
  expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
  expect(trigger().getAttribute('aria-expanded')).toBe('false');
  await open();
  expect(menu().getAttribute('aria-label')).toBe('Share this article');
  expect(items()).toHaveLength(4);
  expect(item('Share via device')).toBeUndefined();
  expect(trigger().getAttribute('aria-expanded')).toBe('true');
  expect(global.fetch).not.toHaveBeenCalled();
});

test('Facebook, WhatsApp and email encode the exact canonical URL and article title safely', async () => {
  await renderMenu();
  await open();
  const facebook = item('Share on Facebook'), whatsapp = item('Share on WhatsApp'), email = item('Share by email');
  const fb = new URL(facebook.href), wa = new URL(whatsapp.href), mail = new URL(email.href);
  expect(fb.origin + fb.pathname).toBe('https://www.facebook.com/sharer/sharer.php');
  expect([...fb.searchParams]).toEqual([['u', url]]);
  expect(wa.origin + wa.pathname).toBe('https://wa.me/');
  expect([...wa.searchParams]).toEqual([['text', `${title}\n${url}`]]);
  expect(mail.protocol).toBe('mailto:');
  expect([...mail.searchParams]).toEqual([['subject', title], ['body', url]]);
  for (const link of [facebook, whatsapp]) {
    expect(link.target).toBe('_blank');
    expect(link.rel.split(' ')).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
  }
  expect(menu().innerHTML).not.toContain('/api/share');
});

test.each(['Enter', ' ', 'ArrowDown'])('%s opens an accessible keyboard menu with Escape focus restoration', async value => {
  await renderMenu();
  await open(value);
  expect(document.activeElement).toBe(item('Share on Facebook'));
  await key(document.activeElement, 'ArrowDown');
  expect(document.activeElement).toBe(item('Share on WhatsApp'));
  await key(document.activeElement, 'End');
  expect(document.activeElement).toBe(item('Copy article link'));
  await key(document.activeElement, 'Home');
  expect(document.activeElement).toBe(item('Share on Facebook'));
  await key(document.activeElement, 'Escape');
  expect(menu()).toBeNull();
  expect(document.activeElement).toBe(trigger());
  expect(toast).not.toHaveBeenCalled();
});

test('outside dismissal performs no sharing action', async () => {
  await renderMenu();
  await open();
  await act(async () => document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 })));
  await settle();
  expect(menu()).toBeNull();
  expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
  expect(toast).not.toHaveBeenCalled();
});

test.each(['false', 'throws'])('a canShare check that %s retains the explicit fallback choices', async mode => {
  setNavigator('share', jest.fn());
  setNavigator('canShare', jest.fn(() => { if (mode === 'throws') throw new Error('Blocked'); return false; }));
  await renderMenu();
  await open();
  expect(navigator.canShare).toHaveBeenCalledWith({ title, url });
  expect(item('Share via device')).toBeUndefined();
  expect(items()).toHaveLength(4);
});

test.each([true, undefined])('native sharing receives exact title and canonical URL when canShare is %s', async capability => {
  const native = jest.fn().mockResolvedValue(undefined);
  setNavigator('share', native);
  if (capability !== undefined) setNavigator('canShare', jest.fn(() => capability));
  await renderMenu();
  await open();
  expect(items()).toHaveLength(5);
  await select('Share via device');
  expect(native).toHaveBeenCalledWith({ title, url });
  expect(menu()).toBeNull();
  expect(document.activeElement).toBe(trigger());
  expect(toast).not.toHaveBeenCalled();
});

test('native cancellation is silent and restores focus without a success or error toast', async () => {
  setNavigator('share', jest.fn().mockRejectedValue(Object.assign(new Error('Cancelled'), { name: 'AbortError' })));
  await renderMenu();
  await open();
  await select('Share via device');
  expect(toast).not.toHaveBeenCalled();
  expect(menu()).toBeNull();
  expect(document.activeElement).toBe(trigger());
});

test('a genuine native-share failure reports an error without claiming publication', async () => {
  setNavigator('share', jest.fn().mockRejectedValue(new Error('Unavailable')));
  await renderMenu();
  await open();
  await select('Share via device');
  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Unable to open sharing', variant: 'destructive' }));
});

test('clipboard feedback waits for completion and uses only the canonical link', async () => {
  let finish;
  setNavigator('clipboard', { writeText: jest.fn(() => new Promise(resolve => { finish = resolve; })) });
  await renderMenu();
  await open();
  await select('Copy article link');
  expect(navigator.clipboard.writeText).toHaveBeenCalledWith(url);
  expect(toast).not.toHaveBeenCalled();
  await act(async () => { finish(); await Promise.resolve(); });
  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith({ title: 'Link Copied!', description: 'Article link copied to clipboard!' });
  expect(document.activeElement).toBe(trigger());
});

test.each(['rejected', 'unavailable'])('clipboard %s produces no false success feedback', async state => {
  setNavigator('clipboard', state === 'unavailable' ? undefined : { writeText: jest.fn().mockRejectedValue(new Error('Denied')) });
  await renderMenu();
  await open();
  await select('Copy article link');
  expect(toast).toHaveBeenCalledTimes(1);
  expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Unable to copy link', variant: 'destructive' }));
  expect(menu()).toBeNull();
});

test('article integration shares the existing canonical identity rather than stale route/query/hash', async () => {
  process.env.REACT_APP_PUBLIC_URL = 'https://cheshiretoday.co.uk';
  loadPublicArticle.mockResolvedValue({ id: '17', title: 'Local investment & new jobs in Cheshire', category: 'Business', content: 'Verified local investment reporting.', publishedDate: '2026-12-02T06:00:00Z' });
  await act(async () => root.render(
    <MemoryRouter initialEntries={['/article/17/old-slug?utm_source=facebook#comments']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes><Route path="/article/:articleId/:slug" element={<ArticlePageV2 categories={[]} />} /></Routes>
    </MemoryRouter>
  ));
  const canonical = 'https://cheshiretoday.co.uk/article/17/local-investment-new-jobs-in-cheshire';
  expect(container.querySelector('link[rel="canonical"]').href).toBe(canonical);
  expect(container.querySelector('meta[property="og:url"]').content).toBe(canonical);
  expect(container.querySelector('meta[property="og:title"]').content).toBe('Local investment & new jobs in Cheshire');
  expect(trigger().parentElement.className).toContain('grid-cols-[minmax(0,1fr)_auto]');
  await open();
  expect(new URL(item('Share on Facebook').href).searchParams.get('u')).toBe(canonical);
  expect(new URL(item('Share by email').href).searchParams.get('subject')).toBe('Local investment & new jobs in Cheshire');
  await select('Copy article link');
  expect(navigator.clipboard.writeText).toHaveBeenCalledWith(canonical);
});
