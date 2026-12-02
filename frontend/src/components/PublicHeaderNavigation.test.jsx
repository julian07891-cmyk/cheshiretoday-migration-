import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import ArticlePageV2 from '../pages/ArticlePageV2';
import AuthorityPage from '../pages/AuthorityPage';
import HomePageV1 from '../pages/HomePageV1';
import LocationPage from './LocationPage';
import { categories } from '../mockData';
import { getHeaderCategoryPath } from './NewsHeader';
import { loadPublicArticle } from '../services/articleViewTracking';

// Keep the real shared header, page callbacks and router; isolate unrelated work.
jest.mock('../services/api', () => ({ articleService: { searchArticles: jest.fn() } }));
jest.mock('../services/articleViewTracking', () => ({ loadPublicArticle: jest.fn() }));
jest.mock('react-helmet-async', () => ({ Helmet: () => null }));
jest.mock('./FestiveBanner', () => () => null);
jest.mock('./FestiveTheme', () => () => null);
jest.mock('./WeatherWidget', () => () => null);
jest.mock('./DarkModeToggle', () => () => null);
jest.mock('./NewsFooter', () => () => null);
jest.mock('./RelatedArticles', () => () => null);
jest.mock('./SubscribeSection', () => () => null);
jest.mock('./JobsWidget', () => ({ SubscribeInlineBanner: () => null }));
jest.mock('./SponsoredPlacement', () => () => null);
jest.mock('./ui/toaster', () => ({ Toaster: () => null }));
jest.mock('./ui/button', () => ({ Button: ({ children, variant, ...props }) => <button {...props}>{children}</button> }));
jest.mock('./ui/badge', () => ({ Badge: ({ children, ...props }) => <span {...props}>{children}</span> }));
jest.mock('./homepage/HeroMonetisationStrip', () => ({
  __esModule: true, ...jest.requireActual('./homepage/HeroMonetisationStrip'), default: () => null,
}));
jest.mock('./AffiliateWidgets', () => ({ AffiliateWidgetSidebar: () => null }));

const article = {
  id: 'test-article', title: 'Cheshire business investment creates jobs',
  category: 'Business', content: 'Verified local investment information.',
  summary: 'Local business news.', publishedDate: '2026-12-02T06:00:00Z',
};
let root, container, originalFetch;
const Probe = () => {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}{location.search}</output>;
};
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  originalFetch = global.fetch;
  global.fetch = jest.fn(async url => ({ ok: true, json: async () =>
    String(url).includes('/authority-pages/')
      ? { title: 'Existing published guide', sections: [] }
      : String(url).includes('/articles/location/') ? { articles: [article], total: 1 } : [],
  }));
  loadPublicArticle.mockReset().mockResolvedValue(article);
  jest.spyOn(console, 'log').mockImplementation(() => {});
  window.scrollTo = jest.fn();
  HTMLElement.prototype.scrollIntoView = jest.fn();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});
const render = async (path, pattern, element) => {
  await act(async () => root.render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes><Route path={pattern} element={element} /><Route path="*" element={<div>Destination</div>} /></Routes>
      <Probe />
    </MemoryRouter>
  ));
};
const currentPath = () => container.querySelector('[data-testid="location"]').textContent;
const pressCategory = async label => {
  const button = Array.from(container.querySelectorAll('header nav button')).find(n => n.textContent.trim() === label);
  expect(button).toBeTruthy();
  await act(async () => button.click());
};

test.each([
  ['all', '/'], ['home', '/'], ['local', '/category/local-news'], ['uk', '/category/uk-news'],
  ['business', '/category/business'], ['finance', '/category/finance'], ['ai-tech', '/category/ai-tech'],
  ['unknown', null], ['constructor', null],
])('existing destination mapping is bounded for %s', (id, expected) => {
  expect(getHeaderCategoryPath(id)).toBe(expected);
});

describe.each(['loading article', 'unavailable article', 'loaded article', 'guide', 'town'])('%s real-header handoff', state => {
  const open = async () => {
    if (state === 'loading article') loadPublicArticle.mockImplementation(() => new Promise(() => {}));
    if (state === 'unavailable article') loadPublicArticle.mockResolvedValue(null);
    if (state === 'guide') await render('/guides/existing-guide', '/guides/:slug', <AuthorityPage />);
    else if (state === 'town') await render('/wilmslow', '/:location', <LocationPage />);
    else await render('/article/test-article/current-story', '/article/:articleId/:slug', <ArticlePageV2 categories={categories} />);
  };
  test.each([['Home', '/'], ['Local', '/category/local-news'], ['UK', '/category/uk-news'], ['Business', '/category/business']])(
    '%s honours the selected destination', async (label, destination) => {
      await open();
      expect(container.querySelector('header [aria-current="page"]')).toBeNull();
      expect(container.querySelector('header a[href="/category/finance"]')).not.toBeNull();
      expect(container.querySelector('header a[href="/category/ai-tech"]')).not.toBeNull();
      await pressCategory(label);
      expect(currentPath()).toBe(destination);
    }
  );
});

test('homepage keeps its exact query filters, active states and original reads', async () => {
  await render('/', '/', <HomePageV1 />);
  const requests = global.fetch.mock.calls.length;
  for (const [label, query] of [['Local', '?category=Local'], ['UK', '?category=UK'], ['Business', '?category=Business'], ['Home', '']]) {
    await pressCategory(label);
    expect(currentPath()).toBe('/' + query);
    expect(container.querySelector('header [aria-current="page"]').textContent.trim()).toBe(label);
  }
  expect(global.fetch).toHaveBeenCalledTimes(requests);
  expect(container.querySelector('header a[href="/category/finance"]')).not.toBeNull();
  expect(container.querySelector('header a[href="/category/ai-tech"]')).not.toBeNull();
  expect(container.querySelector('header a[href="/newsletter"]')).not.toBeNull();
});
