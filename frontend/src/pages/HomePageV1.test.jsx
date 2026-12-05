import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import HomePageV1 from "./HomePageV1";

jest.mock("react-helmet-async", () => ({
  Helmet: ({ children }) => <>{children}</>,
}));
jest.mock("../components/homepage/HomepageLayout", () => ({ children }) => <>{children}</>);
jest.mock("../components/homepage/HomepageHeader", () => () => <header>Cheshire Today</header>);
jest.mock("../components/NewsFooter", () => () => <footer>Footer</footer>);
jest.mock("../components/SubscribeSection", () => () => null);
jest.mock("../components/JobsWidget", () => ({
  SubscribeInlineBanner: () => null,
}));
jest.mock("../components/SponsoredPlacement", () => ({ placement }) => <div data-sponsor-placement={placement} />);
jest.mock("../components/homepage/HeroMonetisationStrip", () => ({
  __esModule: true,
  ...jest.requireActual("../components/homepage/HeroMonetisationStrip"),
  default: props => <div data-guide-strip={JSON.stringify(props)} />,
}));
jest.mock("../components/AffiliateWidgets", () => ({
  AffiliateWidgetSidebar: () => <div data-amazon-sidebar />,
}));
jest.mock("../components/homepage/HeroStoryCard", () => (props) => (
  <article data-hero-title={props.headline} data-image-width={props.imageWidth} data-image-height={props.imageHeight}>{props.headline}</article>
));
jest.mock("../components/homepage/TopStoriesGrid", () => ({ stories }) => (
  <div data-top-stories>
    {stories.map((story) => (
      <article key={story.id} data-card-id={story.id} data-image-dimensions={JSON.stringify(story.image_dimensions || null)}>{story.title}</article>
    ))}
  </div>
));
jest.mock("../components/homepage/LeadSection", () => ({ title, items }) => (
  <section data-lead-section={title}>
    {items.map((item) => (
      <article key={item.id} data-card-id={item.id} data-card-category={item.category}>{item.title}</article>
    ))}
  </section>
));
jest.mock("../components/homepage/SectionHeader", () => ({ title, meta, description }) => (
  <h2 data-section-title={title} data-section-description={description}>{title}{meta ? ` ${meta}` : ""}</h2>
));
jest.mock("../components/CompactArticleCard", () => ({ article, variant, desktopCompact, desktopPaired }) => (
  <article data-card-id={article.id} data-card-variant={variant || "default"} data-desktop-compact={Boolean(desktopCompact)} data-desktop-paired={Boolean(desktopPaired)} data-image-dimensions={JSON.stringify(article.image_dimensions || null)}>{article.title}</article>
));
jest.mock("../components/homepage/TextHeadlineStrip", () => ({ articles }) => (
  <div data-headline-strip>
    {articles.map((article) => (
      <article key={article.id} data-card-id={article.id}>{article.title}</article>
    ))}
  </div>
));

const makeArticle = (index, overrides = {}) => ({
  id: `article-${index}`,
  title: `Cheshire council service update ${index}`,
  summary: "A useful Cheshire council and public services update.",
  content: "A".repeat(1300),
  category: "Local News",
  scope: "cheshire",
  image: `https://example.com/image-${index}.jpg`,
  // Layout fixtures remain fresh against the controlled clock. Explicit stale
  // publication cases below keep their own historical timestamps.
  publishedDate: new Date(Date.now() - index * 60000).toISOString(),
  ...overrides,
});

let container;
let root;

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
});

beforeEach(() => {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: 1200,
  });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  jest.restoreAllMocks();
});

const renderHomepage = async (articles, guides = []) => {
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => articles,
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => guides,
    });

  await act(async () => {
    root.render(
      <MemoryRouter>
        <HomePageV1 />
      </MemoryRouter>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const sectionByTitle = (title) =>
  Array.from(container.querySelectorAll("section")).find(
    (section) => section.querySelector(`[data-section-title="${title}"]`)
  );

const sectionCards = (title) =>
  Array.from(sectionByTitle(title)?.querySelectorAll("[data-card-id]") || []);

const clickButton = async (section, label) => {
  const button = Array.from(section.querySelectorAll("button")).find(
    (candidate) => candidate.textContent === label
  );
  expect(button).toBeTruthy();
  await act(async () => {
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
};

const sidebarCards = title => Array.from(container.querySelectorAll(
  `aside [data-lead-section="${title}"] [data-card-id]`
));

const SIDEBAR_NOW = Date.parse("2026-10-08T12:00:00.000Z");
const hoursBeforeSidebarNow = hours => new Date(SIDEBAR_NOW - hours * 60 * 60 * 1000).toISOString();

const makeNeutralRecentArticles = () => Array.from({ length: 4 }, (_, index) => makeArticle(index, {
  title: `Cheshire public services briefing ${index}`,
  publishedDate: hoursBeforeSidebarNow(index + 1),
  created_at: hoursBeforeSidebarNow(index + 1),
}));

const makeSidebarArticle = (index, module, hoursAgo, overrides = {}) => {
  const moduleDefaults = {
    Business: {
      category: "Business",
      scope: "uk",
      title: `Company manufacturing investment update ${index}`,
      summary: "Companies announced investment, jobs and manufacturing plans.",
    },
    AI: {
      category: "AI & Tech",
      scope: "uk",
      title: `Artificial intelligence software update ${index}`,
      summary: "An artificial intelligence company released a software update.",
    },
    Finance: {
      category: "Finance",
      scope: "uk",
      title: `Mortgage savings update ${index}`,
      summary: "Mortgage and savings interest rate information for customers.",
    },
  }[module];

  return makeArticle(index, {
    ...moduleDefaults,
    publishedDate: hoursBeforeSidebarNow(hoursAgo),
    created_at: hoursBeforeSidebarNow(hoursAgo),
    ...overrides,
  });
};

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(SIDEBAR_NOW);
});

test.each(['valid', 'missing', 'stale', 'malformed'])("hero receives only URL-matching integer image metadata: %s", async kind => {
  const articles = makeNeutralRecentArticles().map(article => ({
    ...article,
    ...(kind === 'missing' ? {} : { image_dimensions: {
      url: kind === 'stale' ? 'https://example.test/old.jpg' : article.image,
      width: kind === 'malformed' ? '640' : 640,
      height: 800,
    } }),
  }));
  await renderHomepage(articles);
  const hero = container.querySelector('[data-hero-title]');
  expect(hero).not.toBeNull();
  expect(hero.getAttribute('data-image-width')).toBe(kind === 'valid' ? '640' : null);
  expect(hero.getAttribute('data-image-height')).toBe(kind === 'valid' ? '800' : null);
});

test.each(['valid', 'missing', 'stale', 'malformed'])("homepage card mappings preserve only matching dimensions: %s", async kind => {
  const articles = makeNeutralRecentArticles().map(article => ({
    ...article,
    image_dimensions: kind === 'missing' ? undefined : {
      url: kind === 'stale' ? '/old.jpg' : article.image,
      width: kind === 'malformed' ? '640' : 640, height: 800,
    },
  }));
  await renderHomepage(articles);
  const cards = container.querySelectorAll('[data-image-dimensions]');
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) {
    const dimensions = JSON.parse(card.getAttribute('data-image-dimensions'));
    if (kind !== 'valid') expect(dimensions).toBeNull();
    else expect(dimensions).toEqual({
      url: articles.find(a => a.id === card.getAttribute('data-card-id')).image,
      width: 640, height: 800,
    });
  }
});

test.each([1440, 390])("Finance omits unrelated fallback stories at %ipx", async width => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  await renderHomepage(Array.from({ length: 30 }, (_, index) => makeArticle(index)));
  expect(sidebarCards('Finance')).toHaveLength(0);
  expect(container.querySelector('aside [data-lead-section="Finance"]')).toBeNull();
  expect(container.querySelector('aside').classList.contains('hidden')).toBe(true);
  expect(container.querySelector('aside').classList.contains('lg:block')).toBe(true);
});

test("Finance retains a smaller eligible pool without filling unrelated slots", async () => {
  const articles = [
    ...makeNeutralRecentArticles(),
    ...Array.from({ length: 6 }, (_, index) => makeArticle(index + 4, {
      publishedDate: hoursBeforeSidebarNow(10 + index),
      created_at: hoursBeforeSidebarNow(10 + index),
    })),
  ];
  for (let index = 10; index < 13; index += 1) {
    articles[index] = makeArticle(index, {
      title: `Savings interest update ${index}`, category: 'Finance', section: 'money',
      publishedDate: hoursBeforeSidebarNow(30 + index),
      created_at: hoursBeforeSidebarNow(30 + index),
    });
  }
  await renderHomepage(articles);
  const cards = sidebarCards('Finance');
  expect(cards.map(card => card.textContent)).toEqual(
    articles.slice(10, 13).map(article => article.title)
  );
  expect(cards[0].dataset.cardCategory).toBe('Finance');
  expect(new Set(cards.map(card => card.dataset.cardId)).size).toBe(cards.length);
});

test("Finance preserves capped housing enrichment without unrelated fallback", async () => {
  const articles = [
    ...makeNeutralRecentArticles(),
    ...Array.from({ length: 26 }, (_, index) => makeArticle(index + 4, {
      publishedDate: hoursBeforeSidebarNow(10 + index),
      created_at: hoursBeforeSidebarNow(10 + index),
    })),
  ];
  for (let index = 15; index < 20; index += 1) {
    articles[index] = makeArticle(index, {
      title: `Housing development update ${index}`,
      section: 'housing',
      publishedDate: hoursBeforeSidebarNow(30 + index),
      created_at: hoursBeforeSidebarNow(30 + index),
    });
  }
  await renderHomepage(articles);
  expect(sidebarCards('Finance').map(card => card.textContent)).toEqual(
    articles.slice(15, 17).map(item => item.title)
  );
});

test("Business and AI sidebar pools retain their own stories while Finance stays empty", async () => {
  const articles = Array.from({ length: 12 }, (_, index) => makeArticle(index));
  for (let index = 12; index < 36; index += 1) {
    articles.push(makeArticle(index, index < 24 ? {
      category: 'Business', title: `Company manufacturing investment ${index}`, scope: 'uk',
      publishedDate: hoursBeforeSidebarNow(12 + index), created_at: hoursBeforeSidebarNow(12 + index),
    } : {
      category: 'AI & Tech', title: `Artificial intelligence software update ${index}`, scope: 'uk',
      publishedDate: hoursBeforeSidebarNow(12 + index), created_at: hoursBeforeSidebarNow(12 + index),
    }));
  }
  await renderHomepage(articles);
  expect(sidebarCards('Business')).toHaveLength(3);
  expect(sidebarCards('AI & Tech')).toHaveLength(6);
  expect(sidebarCards('Business').every(card => card.textContent.startsWith('Company manufacturing'))).toBe(true);
  expect(sidebarCards('AI & Tech').every(card => card.textContent.startsWith('Artificial intelligence'))).toBe(true);
  expect(sidebarCards('Finance')).toHaveLength(0);
});

test("Finance does not treat vaccination rates or save-our-school campaigns as money stories", async () => {
  const articles = [
    ...makeNeutralRecentArticles(),
    makeSidebarArticle(10, "Finance", 10),
    makeSidebarArticle(11, "Finance", 11),
    makeArticle(12, {
      title: "Childhood vaccination rates fall below public-health target",
      summary: "Health officials discussed vaccination rates across the region.",
      category: "UK News",
      scope: "uk",
      publishedDate: hoursBeforeSidebarNow(12),
      created_at: hoursBeforeSidebarNow(12),
    }),
    makeArticle(13, {
      title: "Parents launch save our school campaign",
      summary: "Families urged councillors to save their community school.",
      category: "UK News",
      scope: "uk",
      publishedDate: hoursBeforeSidebarNow(13),
      created_at: hoursBeforeSidebarNow(13),
    }),
  ];

  await renderHomepage(articles);

  const financeTitles = sidebarCards("Finance").map(card => card.textContent);
  expect(financeTitles).not.toContain(articles[6].title);
  expect(financeTitles).not.toContain(articles[7].title);
});

test.each([
  ["Mortgage rate falls for first-time buyers", "Mortgage rates changed for first-time buyers.", "Finance", undefined],
  ["Bank cuts interest rate on home loans", "The bank reduced its interest rate.", "Finance", undefined],
  ["New ISA and savings options announced", "New ISA and savings accounts were announced.", "Finance", undefined],
  ["Council tax changes take effect next month", "Council tax bills will change.", "Finance", "tax"],
  ["Planning application approved for new homes", "The housing development includes 80 homes.", "Local News", "planning"],
])("Finance retains genuine context: %s", async (title, summary, category, section) => {
  const candidate = makeArticle(24, {
    title,
    summary,
    category,
    section,
    scope: category === "Local News" ? "cheshire" : "uk",
    publishedDate: hoursBeforeSidebarNow(16),
    created_at: hoursBeforeSidebarNow(16),
  });
  const articles = [
    ...makeNeutralRecentArticles(),
    makeSidebarArticle(20, "Business", 8, { title: "Company profits rise after manufacturing investment" }),
    makeSidebarArticle(21, "Business", 9, { title: "Industry company reports revenue growth" }),
    makeArticle(22, {
      title: "Housing development approved for town centre",
      summary: "A planning application for homes was approved.",
      category: "Local News",
      scope: "cheshire",
      publishedDate: hoursBeforeSidebarNow(10),
      created_at: hoursBeforeSidebarNow(10),
    }),
    candidate,
  ];

  await renderHomepage(articles);

  expect(sidebarCards("Finance").map(card => card.textContent)).toContain(candidate.title);
});

test.each([
  ["Business", 3],
  ["AI & Tech", 6],
  ["Finance", 6],
])("%s prefers qualified published stories from the first 48 hours", async (section, capacity) => {
  const module = section === "AI & Tech" ? "AI" : section;
  const articles = [
    ...makeNeutralRecentArticles(),
    ...Array.from({ length: capacity + 3 }, (_, index) =>
      makeSidebarArticle(100 + index, module, 12 + index)
    ),
    ...Array.from({ length: capacity }, (_, index) =>
      makeSidebarArticle(200 + index, module, 72 + index)
    ),
  ];

  await renderHomepage(articles);

  const selectedTitles = sidebarCards(section).map(card => card.textContent);
  expect(selectedTitles).toHaveLength(capacity);
  expect(selectedTitles.every(title => articles.slice(4, 4 + capacity + 3).some(article => article.title === title))).toBe(true);
});

test.each([
  ["Business", "Business", 3, 2],
  ["AI & Tech", "AI", 6, 2],
  ["Finance", "Finance", 6, 2],
])("%s widens through seven days but does not use older stories to fill capacity", async (section, module, capacity, recentCount) => {
  const recent = Array.from({ length: recentCount + (module === "Business" ? 1 : module === "AI" ? 1 : 0) }, (_, index) =>
    makeSidebarArticle(300 + index, module, 24 + index)
  );
  const withinSevenDays = Array.from({ length: module === "Business" ? 1 : 2 }, (_, index) =>
    makeSidebarArticle(400 + index, module, 72 + index * 24)
  );
  const older = Array.from({ length: capacity + 2 }, (_, index) =>
    makeSidebarArticle(500 + index, module, 8 * 24 + index)
  );
  const articles = [...makeNeutralRecentArticles(), ...recent, ...withinSevenDays, ...older];

  await renderHomepage(articles);

  const selectedTitles = sidebarCards(section).map(card => card.textContent);
  expect(selectedTitles).toEqual(expect.arrayContaining(withinSevenDays.map(article => article.title)));
  for (const article of older) expect(selectedTitles).not.toContain(article.title);
  expect(selectedTitles.length).toBeLessThan(capacity);
});

test.each([
  ["Business", "Business"],
  ["AI & Tech", "AI"],
  ["Finance", "Finance"],
])("%s uses publishedDate rather than recent import metadata for its seven-day boundary", async (section, module) => {
  const staleButRecentlyImported = Array.from({ length: 4 }, (_, index) =>
    makeSidebarArticle(600 + index, module, 8 * 24 + index, {
      created_at: hoursBeforeSidebarNow(index + 1),
      id: `6ac7777${index}0000000000000000`,
    })
  );
  const articles = [
    ...makeNeutralRecentArticles(),
    ...Array.from({ length: module === "Business" ? 2 : module === "AI" ? 1 : 0 }, (_, index) =>
      makeSidebarArticle(610 + index, module, 24 + index)
    ),
    ...staleButRecentlyImported,
  ];

  await renderHomepage(articles);

  const selectedTitles = sidebarCards(section).map(card => card.textContent);
  for (const article of staleButRecentlyImported) expect(selectedTitles).not.toContain(article.title);
});

test("sidebar freshness contract preserves Hero, Top Stories, editorial filtering, dedupe and shared requests", async () => {
  const duplicateTitle = "Company manufacturing investment duplicate";
  const crimeStory = makeSidebarArticle(700, "Business", 10, {
    title: "Company director jailed after crown court trial",
    summary: "The court sentenced the company director after a trial.",
  });
  const articles = [
    ...makeNeutralRecentArticles(),
    makeSidebarArticle(701, "Business", 8, { title: duplicateTitle }),
    makeSidebarArticle(702, "Business", 9, { title: duplicateTitle }),
    crimeStory,
    ...Array.from({ length: 6 }, (_, index) => makeSidebarArticle(710 + index, "AI", 12 + index)),
  ];

  await renderHomepage(articles);

  expect(container.querySelector("[data-hero-title]")).toBeTruthy();
  expect(container.querySelectorAll("[data-top-stories] [data-card-id]").length).toBeGreaterThan(0);
  expect(container.textContent).not.toContain(crimeStory.title);
  const renderedSidebarIds = Array.from(container.querySelectorAll("aside [data-card-id]"))
    .map(card => card.dataset.cardId);
  expect(new Set(renderedSidebarIds).size).toBe(renderedSidebarIds.length);
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(global.fetch.mock.calls[0][0]).toMatch(/\/api\/articles\?limit=80$/);
  expect(global.fetch.mock.calls.filter(([url]) => String(url).includes("/api/articles"))).toHaveLength(1);
});

test("dead Most Read allocation reserves nothing and Latest expands deterministically", async () => {
  const articles = Array.from({ length: 33 }, (_, index) => makeArticle(index, {
    publishedDate: hoursBeforeSidebarNow(index / 60),
  }));
  await renderHomepage(articles);

  expect(container.textContent).not.toContain("Most Read");

  const latest = sectionByTitle("Latest");
  const moreStories = sectionByTitle("More stories");

  expect(sectionCards("Latest")).toHaveLength(12);
  expect(sectionCards("Latest").map((card) => card.textContent)).toEqual(
    articles.slice(1, 13).map((article) => article.title)
  );
  expect(sectionCards("More stories")).toHaveLength(12);

  await clickButton(latest, "Show more");
  expect(sectionCards("Latest")).toHaveLength(32);
  expect(sectionCards("Latest").map((card) => card.textContent)).toEqual(
    articles.slice(1).map((article) => article.title)
  );
  expect(latest.textContent).not.toContain("Show more");

  await clickButton(moreStories, "Show more");
  expect(sectionCards("More stories")).toHaveLength(27);
  expect(moreStories.textContent).not.toContain("Show more");

  const exclusiveIds = new Set([
    container.querySelector("[data-hero-title]")?.getAttribute("data-hero-title"),
    ...Array.from(container.querySelectorAll("[data-top-stories] [data-card-id]")).map(
      (card) => card.textContent
    ),
  ]);
  for (const card of sectionCards("More stories")) {
    expect(exclusiveIds.has(card.textContent)).toBe(false);
  }
});

test("Latest uses the editorial card variant before and after the guide strip", async () => {
  const articles = Array.from({ length: 12 }, (_, index) => makeArticle(index));
  await renderHomepage(articles);

  const latest = sectionByTitle("Latest");
  const compactCards = Array.from(latest.querySelectorAll("[data-card-variant]"));

  expect(compactCards.length).toBeGreaterThan(0);
  expect(compactCards.every((card) => card.getAttribute("data-card-variant") === "editorial")).toBe(true);
});

test('desktop hybrid keeps the first three features and compacts later cards without moving guides or stories', async () => {
  await renderHomepage(Array.from({ length: 50 }, (_, index) => makeArticle(index, index < 18 ? {} : {
    category: 'Business', title: `Cheshire manufacturing investment and jobs ${index}`,
  })));
  for (const title of ['Latest', 'Business & Finance', 'More stories']) {
    const section = sectionByTitle(title);
    expect(section).toBeTruthy();
    const cards = Array.from(section.querySelectorAll('[data-card-variant]'));
    expect(cards.length).toBeGreaterThan(6);
    cards.forEach((card, index) => {
      expect(card.dataset.desktopCompact).toBe(String(index >= 3));
      if (index < 3) expect(card.parentElement.className).toBe('lg:col-span-2');
      if (index >= 3 && index < 5) expect(card.parentElement.className).toBe('lg:col-span-6 xl:col-span-3');
      if (index === 5) expect(card.parentElement.className).toBe('lg:col-span-6');
      expect(card.dataset.desktopPaired).toBe(String(index >= 3 && index !== 5));
    });
  }
  const latest = sectionByTitle('Latest');
  expect(sectionCards('Latest').map(card => card.dataset.cardId)).toEqual(
    [1, 2, 18, 19, 3, 4, 5, 20, 21, 6, 7, 8].map(index => `article-${index}`)
  );
  const before = latest.querySelector('[data-guide-strip]').parentElement.previousElementSibling;
  expect(before.querySelectorAll('[data-card-id]')).toHaveLength(6);
  const after = latest.querySelector('[data-guide-strip]').parentElement.nextElementSibling;
  expect(after.className).toContain('sm:grid-cols-2');
  expect(after.className).toContain('lg:grid-cols-1 xl:grid-cols-2');
  expect(after.className).not.toContain('lg:grid-cols-3');
  expect(after.querySelectorAll('[data-card-id]')).toHaveLength(6);
  await clickButton(latest, 'Show more');
  expect(sectionCards('Latest').slice(0, 12).map(card => card.dataset.cardId)).toEqual(
    [1, 2, 18, 19, 3, 4, 5, 20, 21, 6, 7, 8].map(index => `article-${index}`)
  );
});

test.each([4, 5, 6])('desktop Latest pairs secondary cards without gaps for %i image cards', async count => {
  await renderHomepage(Array.from({ length: count + 1 }, (_, index) => makeArticle(index)));
  const cards = sectionCards('Latest');
  expect(cards).toHaveLength(count);
  cards.slice(0, 3).forEach(card => expect(card.parentElement.className).toBe('lg:col-span-2'));
  cards.slice(3).forEach((card, index) => {
    const unpairedLast = (count - 3) % 2 === 1 && index === count - 4;
    expect(card.parentElement.className).toBe(unpairedLast ? 'lg:col-span-6' : 'lg:col-span-6 xl:col-span-3');
    expect(card.dataset.desktopPaired).toBe(String(!unpairedLast));
  });
});

test('mobile lists have no headline-mode controls and preserve Show more and commercial placements', async () => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
  await renderHomepage(Array.from({ length: 33 }, (_, index) => makeArticle(index)));
  expect(container.querySelector('button[aria-pressed]')).toBeNull();
  expect(container.textContent).not.toMatch(/Full headlines|Compact headlines/i);
  const latestIds = () => sectionCards('Latest').map(card => card.dataset.cardId);
  const originalIds = latestIds();
  const sponsors = Array.from(container.querySelectorAll('[data-sponsor-placement]')).map(node => node.outerHTML);
  await clickButton(sectionByTitle('Latest'), 'Show more');
  expect(sectionCards('Latest').length).toBeGreaterThan(4);
  expect(latestIds().slice(0, originalIds.length)).toEqual(originalIds);
  expect(container.querySelector('button[aria-pressed]')).toBeNull();
  expect(Array.from(container.querySelectorAll('[data-sponsor-placement]')).map(node => node.outerHTML)).toEqual(sponsors);
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test("guide strips retain selection props and distinct measurement placements", async () => {
  await renderHomepage(Array.from({ length: 12 }, (_, index) => makeArticle(index)));
  const strips = Array.from(container.querySelectorAll('[data-guide-strip]')).map(el => JSON.parse(el.dataset.guideStrip));
  expect(strips.slice(0, 2)).toEqual([
    { limit: 2, compact: true, focus: 'finance', placement: 'homepage_finance_guides' },
    { start: 0, limit: 2, compact: true, eyebrow: 'Popular guides', title: 'More practical next steps', excludeFocus: 'finance', placement: 'homepage_popular_guides' },
  ]);
  expect(strips[2]).toEqual(expect.objectContaining({
    limit: 1,
    compact: true,
    sidebar: true,
    placement: 'homepage_sidebar_guide',
    eyebrow: 'Useful guide',
  }));
  expect(strips[2].excludeHrefs).toHaveLength(4);
  expect(new Set(strips[2].excludeHrefs).size).toBe(4);
  expect(container.querySelector('[data-amazon-sidebar]')).toBeNull();
  expect(container.querySelector('[data-sponsor-placement="homepage_sidebar"]')).not.toBeNull();
});

test("mobile homepage does not mount guide strips", async () => {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: 390,
  });

  await renderHomepage(Array.from({ length: 12 }, (_, index) => makeArticle(index)));

  expect(container.querySelectorAll("[data-guide-strip]")).toHaveLength(0);
  expect(container.querySelector('[data-amazon-sidebar]')).toBeNull();
});

test.each([390, 768, 1023])('hidden sidebar has no guide mounted at %ipx', async width => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  await renderHomepage(Array.from({ length: 12 }, (_, index) => makeArticle(index)));
  expect(container.querySelector('aside [data-guide-strip]')).toBeNull();
  expect(container.querySelector('[data-amazon-sidebar]')).toBeNull();
});

test('sidebar receives only published guide destinations from the existing request', async () => {
  await renderHomepage(Array.from({ length: 12 }, (_, index) => makeArticle(index)), [
    { slug: 'best-accounting-software-uk', status: 'published' },
    { slug: 'draft-guide', status: 'draft' },
    { status: 'published' },
  ]);
  const props = JSON.parse(container.querySelector('aside [data-guide-strip]').dataset.guideStrip);
  expect(props.allowedHrefs).toEqual(['/guides/best-accounting-software-uk']);
  expect(props.limit).toBe(1);
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(global.fetch.mock.calls[1][0]).toMatch(/\/api\/authority-pages\?limit=10&status=published$/);
});

test("Latest keeps approved unique stories only and hides an unnecessary toggle", async () => {
  const duplicateTitle = "Cheshire council budget update";
  const articles = [
    makeArticle(0),
    makeArticle(1, { title: duplicateTitle }),
    makeArticle(2, { title: duplicateTitle }),
    makeArticle(3),
    makeArticle(3, { title: "Duplicate identifier should not render" }),
    makeArticle(4, {
      title: "Police investigate a burglary",
      summary: "A suspect was arrested and charged at court.",
    }),
  ];

  await renderHomepage(articles);

  const latestCards = sectionCards("Latest");
  expect(latestCards.map((card) => card.textContent)).toEqual([
    duplicateTitle,
    articles[3].title,
  ]);
  expect(latestCards.map((card) => card.textContent)).not.toContain(
    container.querySelector("[data-hero-title]")?.getAttribute("data-hero-title")
  );
  expect(new Set(latestCards.map((card) => card.getAttribute("data-card-id"))).size)
    .toBe(latestCards.length);
  expect(sectionByTitle("Latest").textContent).not.toContain("Show more");
  expect(container.textContent).not.toContain("Police investigate a burglary");
  expect(container.textContent).not.toContain("Duplicate identifier should not render");
});

const makeCounterArticle = (id, category, hoursAgo, overrides = {}) => makeArticle(900, {
  id: `article-${id}`,
  category,
  scope: category === "Local News" ? "cheshire" : "uk",
  title: `${category} public service bulletin ${id}`,
  summary: "A public service update for readers.",
  publishedDate: hoursBeforeSidebarNow(hoursAgo),
  created_at: hoursBeforeSidebarNow(hoursAgo),
  ...overrides,
});

const topCounterIds = () => Array.from(
  container.querySelector("[data-top-stories]").querySelectorAll("[data-card-id]")
).map(card => card.dataset.cardId);

const counterSupport = () => [
  makeCounterArticle("business-a", "Business", 4),
  makeCounterArticle("business-b", "Business", 5),
  makeCounterArticle("tech", "Tech", 6),
];

const propertyHero = () => makeCounterArticle("hero", "Local News", 0, {
  title: "Planning application approved for Cheshire homes",
});

test("Top Stories counter: the Local Hero does not consume either Local card", async () => {
  const hero = makeCounterArticle("hero", "Local News", 0);
  const localA = makeCounterArticle("local-a", "Local News", 1);
  const localB = makeCounterArticle("local-b", "Local News", 2);
  await renderHomepage([hero, localA, localB, ...counterSupport()]);

  expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero.title);
  expect(topCounterIds()).toEqual([
    localA.id, localB.id, "article-business-a", "article-business-b", "article-tech",
  ]);
  expect(topCounterIds()).not.toContain(hero.id);
});

test.each(["identifier", "title"])("Top Stories counter: rejected Local duplicate %s leaves its slot available", async duplicateKind => {
  const localA = makeCounterArticle("local-a", "Local News", 1);
  const duplicate = makeCounterArticle("duplicate", "Local News", 1.5, duplicateKind === "identifier"
    ? { id: localA.id }
    : { title: `  ${localA.title.toUpperCase()}  ` });
  const localB = makeCounterArticle("local-b", "Local News", 2);
  await renderHomepage([propertyHero(), localA, duplicate, localB, ...counterSupport()]);

  expect(topCounterIds()).toEqual([
    localA.id, localB.id, "article-business-a", "article-business-b", "article-tech",
  ]);
  expect(new Set(topCounterIds()).size).toBe(5);
});

test.each(["identifier", "title"])("Top Stories counter: rejected Business duplicate %s leaves its slot available", async duplicateKind => {
  const [businessA, businessB, tech] = counterSupport();
  const duplicate = makeCounterArticle("duplicate", "Business", 4.5, duplicateKind === "identifier"
    ? { id: businessA.id }
    : { title: `  ${businessA.title.toUpperCase()}  ` });
  const localA = makeCounterArticle("local-a", "Local News", 1);
  const localB = makeCounterArticle("local-b", "Local News", 2);
  await renderHomepage([propertyHero(), localA, localB, businessA, duplicate, businessB, tech]);

  expect(topCounterIds()).toEqual([localA.id, localB.id, businessA.id, businessB.id, tech.id]);
});

test("Top Stories counter: a Business-overlap Hero does not consume a Business card", async () => {
  const hero = makeCounterArticle("hero", "Local News", 0, {
    title: "Cheshire business investment creates jobs",
    featured: true,
  });
  const localA = makeCounterArticle("local-a", "Local News", 1);
  const localB = makeCounterArticle("local-b", "Local News", 2);
  await renderHomepage([hero, localA, localB, ...counterSupport()]);

  expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero.title);
  expect(topCounterIds()).toEqual([
    localA.id, localB.id, "article-business-a", "article-business-b", "article-tech",
  ]);
});

test("Top Stories counter: an AI/Tech Hero does not consume the AI/Tech card", async () => {
  const hero = makeCounterArticle("hero", "Tech", 0);
  const tech = makeCounterArticle("tech-next", "Tech", 1);
  const [businessA, businessB] = counterSupport().map(a => ({ ...a, content: "Short article." }));
  const ukA = makeCounterArticle("uk-a", "UK News", 7, { content: "Short article." });
  const ukB = makeCounterArticle("uk-b", "UK News", 8, { content: "Short article." });
  await renderHomepage([hero, tech, businessA, businessB, ukA, ukB]);

  expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero.title);
  expect(topCounterIds()).toEqual([businessA.id, businessB.id, tech.id, ukA.id, ukB.id]);
});

test("Top Stories counter: a Property Hero does not consume the Finance card", async () => {
  const hero = propertyHero();
  const localA = makeCounterArticle("local-a", "Local News", 1);
  const localB = makeCounterArticle("local-b", "Local News", 2);
  const [businessA, businessB] = counterSupport();
  const property = makeCounterArticle("property", "Finance", 6, {
    title: "Planning application approved for new homes",
  });
  const uk = makeCounterArticle("uk", "UK News", 7);
  await renderHomepage([hero, localA, localB, businessA, businessB, property, uk]);

  expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero.title);
  expect(topCounterIds()).toEqual([localA.id, localB.id, businessA.id, businessB.id, property.id]);
});

test("Top Stories counter: a UK Hero does not consume the UK card before safety fill", async () => {
  const hero = makeCounterArticle("hero", "UK News", 0);
  const business = counterSupport().slice(0, 2).map(a => ({ ...a, featured: true, content: "Short article." }));
  const tech = makeCounterArticle("tech", "Tech", 6, { content: "Short article." });
  const property = makeCounterArticle("property", "Finance", 7, {
    title: "Planning application approved for new homes", content: "Short article.",
  });
  const uk = makeCounterArticle("uk-next", "UK News", 8, { content: "Short article." });
  const filler = makeCounterArticle("filler", "Business", 1, { content: "Short article." });
  await renderHomepage([hero, filler, ...business, tech, property, uk]);

  expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero.title);
  expect(topCounterIds()).toEqual([business[0].id, business[1].id, tech.id, property.id, uk.id]);
});

describe("Top Stories publication freshness", () => {
  const now = Date.parse("2026-12-01T09:00:00.000Z");
  const hour = 60 * 60 * 1000;
  const article = (id, category, hoursAgo, overrides = {}) => makeCounterArticle(id, category, hoursAgo, {
    publishedDate: new Date(now - hoursAgo * hour).toISOString(),
    created_at: new Date(now - hoursAgo * hour).toISOString(),
    ...overrides,
  });
  const hero = () => article("freshness-hero", "Local News", 0);
  const selectedIds = () => Array.from(container.querySelector("[data-top-stories]")?.querySelectorAll("[data-card-id]") || [])
    .map(card => card.dataset.cardId);

  beforeEach(() => {
    Date.now.mockReturnValue(now);
  });

  test("a 61-day high-scoring Finance story cannot displace recent Business coverage", async () => {
    const localA = article("fresh-local-a", "Local News", 1);
    const localB = article("fresh-local-b", "Local News", 2);
    const stale = article("october-prices", "Finance", 61 * 24, {
      title: "North West house prices rise 3.9% as UK growth slows sharply",
      summary: "Nationwide says the North West, including Cheshire, remained England's strongest-performing region despite weaker growth across the wider UK housing market.",
    });
    const crewe = article("fresh-investment", "Business", 27, {
      title: "Crewe investment plans support jobs",
    });
    const prices = article("fresh-prices", "Finance", 26, {
      title: "UK house prices forecast to fall relative to incomes",
      summary: "Housing and mortgage costs affect household budgets.",
    });
    const tech = article("fresh-tech", "Tech", 3);
    await renderHomepage([hero(), localA, localB, stale, crewe, prices, tech]);

    expect(selectedIds()).toEqual([localA.id, localB.id, crewe.id, prices.id, tech.id]);
    expect(selectedIds().slice(0, 4)).not.toContain(stale.id);
    expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero().title);
    expect(sectionCards("Latest").map(card => card.dataset.cardId)).toEqual([
      localA.id, localB.id, prices.id, crewe.id, tech.id,
    ]);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/api\/articles\?limit=80$/);
  });

  test.each([
    ["one hour old", 1, true],
    ["one millisecond inside seven days", 168 - 1 / hour, true],
    ["exactly seven days old", 168, true],
    ["one millisecond beyond seven days", 168 + 1 / hour, false],
    ["eight days old", 192, false],
  ])("uses the publication boundary consistently: %s", async (_label, age, eligible) => {
    const candidate = article("boundary", "Business", age);
    await renderHomepage([hero(), candidate]);
    expect(selectedIds()).toEqual(eligible ? [candidate.id] : []);
  });

  test.each([
    ["Local", "Local News", {}],
    ["Business", "Business", {}],
    ["AI/Tech", "Tech", {}],
    ["Property", "Finance", { title: "Planning application approved for new homes" }],
    ["UK", "UK News", {}],
    ["safety fill", "General", { scope: "national" }],
  ])("%s selection cannot reintroduce a stale article", async (_pass, category, overrides) => {
    const stale = article("pass-stale", category, 192, {
      ...overrides,
      featured: true,
      force_live: true,
      is_priority_cheshire: true,
      created_at: new Date(now).toISOString(),
    });
    await renderHomepage([hero(), stale]);
    expect(selectedIds()).toEqual([]);
  });

  test.each([undefined, null, "", "not-a-date"])("invalid publication %p cannot use a recent import timestamp", async publishedDate => {
    const candidate = article("invalid-date", "Business", 1, {
      publishedDate,
      featured: true,
      force_live: true,
      is_priority_cheshire: true,
    });
    await renderHomepage([hero(), candidate]);
    expect(selectedIds()).toEqual([]);
  });

  test.each(["identifier", "title"])("stale rejection does not reserve a fresh article's %s", async duplicateKind => {
    const fresh = article("dedupe-fresh", "Business", 1);
    const stale = article("dedupe-stale", "Business", 192, {
      featured: true,
      force_live: true,
      ...(duplicateKind === "identifier" ? { id: fresh.id } : { title: fresh.title }),
    });
    await renderHomepage([hero(), stale, fresh]);
    expect(selectedIds()).toEqual([fresh.id]);
    const selected = container.querySelector("[data-top-stories] [data-card-id]");
    expect(selected.textContent).toBe(fresh.title);
  });

  test("insufficient recent inventory leaves Top Stories and Latest empty without changing an older Hero", async () => {
    const olderHero = article("older-hero", "Local News", 192);
    const olderBusiness = article("older-business", "Business", 193);
    const olderUK = article("older-uk", "UK News", 194);
    await renderHomepage([olderHero, olderBusiness, olderUK]);
    expect(selectedIds()).toEqual([]);
    expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(olderHero.title);
    expect(sectionCards("Latest")).toEqual([]);
  });
});

describe("contextual Finance eligibility without allocation changes", () => {
  const now = Date.parse("2026-12-05T09:00:00Z");
  const makeFinance = (id, hoursAgo, overrides = {}) => makeArticle(900, {
    id: `article-${id}`, category: "Finance", scope: "uk", content: null,
    publishedDate: new Date(now - hoursAgo * 3600000).toISOString(),
    created_at: new Date(now - hoursAgo * 3600000).toISOString(),
    ...overrides,
  });
  const bank = content => makeFinance("bank-approval", 33, {
    title: "Coventry Building Society takeover of Co-op Bank approved by High Court – what it means for your savings and more",
    summary: "Coventry Building Society’s takeover of The Co-operative Bank has been approved by the High Court, with the legal transfer due on 1 January.",
    content,
  });
  const energy = content => makeFinance("energy-policy", 26, {
    title: "The chancellor wants us all to fix our energy bills. But what’s the best deal for you?",
    summary: "With the price cap rising in January, the government is urging households to consider fixed-rate energy tariffs.",
    content,
  });
  const sentinel = () => makeFinance("sentinel", 40, {
    category: "Business", title: "Manufacturing investment creates jobs",
    summary: "A company announced new investment.", content: "A".repeat(1300),
  });
  const localHero = () => makeFinance("local-hero", 1, {
    category: "Local News", scope: "cheshire", title: "Cheshire council approves service investment",
    summary: "A local public services update.", content: "A".repeat(1300),
  });

  beforeEach(() => Date.now.mockReturnValue(now));

  test.each([null, "complete"])("approved Finance examples retain newest-first Finance ordering with %s bodies", async bodyKind => {
    const approval = bank(bodyKind === "complete" ? "The High Court approved the transfer of the bank's business. Accounts and savings will move on the agreed date." : null);
    const policy = energy(bodyKind === "complete" ? "The chancellor urged households to consider fixing energy bills before the price cap changes. Fixed unit rates do not guarantee total bills; exit fees and usage matter." : null);
    const hero = localHero();
    await renderHomepage([sentinel(), approval, hero, policy, { ...approval }]);
    expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero.title);
    expect(sectionCards("Latest").map(card => card.dataset.cardId)).toEqual([
      policy.id, approval.id, sentinel().id,
    ]);
    expect(topCounterIds()).toContain(approval.id);
    expect(topCounterIds()).toContain(policy.id);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/api\/articles\?limit=80$/);
  });

  test("the separate court-sensitive Hero safeguard is unchanged", async () => {
    const approval = { ...bank("A".repeat(1300)), publishedDate: new Date(now).toISOString() };
    const ordinary = sentinel();
    await renderHomepage([approval, ordinary]);
    expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(ordinary.title);
    expect(sectionCards("Latest").map(card => card.dataset.cardId)).toEqual([approval.id]);
  });

  test("a newly eligible but old financial approval cannot bypass Top Stories or Latest freshness", async () => {
    const approval = { ...bank(null), publishedDate: new Date(now - 8 * 86400000).toISOString() };
    await renderHomepage([localHero(), approval, sentinel()]);
    expect(topCounterIds()).not.toContain(approval.id);
    expect(sectionCards("Latest").map(card => card.dataset.cardId)).not.toContain(approval.id);
  });

  test.each([
    ["generic best-deal shopping", { title: "Best energy deals to buy now", summary: "Government changes may affect bills." }],
    ["buying guide", { content: "A buying guide to household energy tariffs." }],
    ["ranked products", { content: "Our top 5 energy deals, ranked for shoppers." }],
    ["word-number ranking", { title: "Ofgem price cap: the best energy tariffs — our top three", summary: "Compare providers and choose today's cheapest deal." }],
    ["other word-number ranking", { title: "Ofgem price cap: the best energy tariffs — our top fifteen", summary: "Compare providers and choose today's cheapest deal." }],
    ["sponsored promotion", { content: "This sponsored promotion compares energy providers." }],
    ["affiliate promotion", { content: "Use our affiliate links for the best energy offers." }],
    ["coupon promotion", { content: "Use a discount code to get this energy offer." }],
    ["existing unrelated shopping veto", { content: "Our coffee machines were tried and tested." }],
    ["criminal evidence", { content: "The director was jailed after a court trial." }],
  ])("policy-led Finance wording cannot rescue %s", async (_label, changes) => {
    const candidate = { ...energy(null), ...changes };
    await renderHomepage([localHero(), sentinel(), candidate]);
    expect(container.textContent).not.toContain(candidate.title);
  });

  test.each([
    ["director sentenced", "The director was jailed after the bank takeover."],
    ["fraud prosecution", "A fraud prosecution followed the transfer."],
    ["criminal case", "The court considered a criminal case involving the merger."],
    ["independent filler", "The celebrity released a music video."],
  ])("a corporate approval cannot bypass %s", async (_label, content) => {
    const candidate = bank(content);
    await renderHomepage([localHero(), sentinel(), candidate]);
    expect(container.textContent).not.toContain(candidate.title);
  });

  test("an incidental policy reference does not rescue a product-led best listicle", async () => {
    const candidate = { ...energy(null), title: "Best mortgage deals ranked for borrowers", summary: "The chancellor discussed the budget." };
    await renderHomepage([localHero(), sentinel(), candidate]);
    expect(container.textContent).not.toContain(candidate.title);
  });
});

describe("owner-approved Local-first mixed Latest", () => {
  const now = Date.parse("2026-12-05T06:23:20Z");
  const story = (id, category, hoursAgo, overrides = {}) => makeArticle(0, {
    id, category, scope: category === "Local News" ? "cheshire" : "uk",
    title: `${category} reporting ${id}`, summary: "A public service and economic update.",
    publishedDate: new Date(now - hoursAgo * 3600000).toISOString(),
    created_at: new Date(now).toISOString(), ...overrides,
  });
  const hero = () => story("mixed-hero", "Local News", 0);
  const latestIds = () => sectionCards("Latest").map(card => card.dataset.cardId);
  const expand = async () => {
    const section = sectionByTitle("Latest");
    if (Array.from(section?.querySelectorAll("button") || []).some(b => b.textContent === "Show more")) {
      await clickButton(section, "Show more");
    }
  };
  beforeEach(() => { Date.now.mockReturnValue(now); });

  test("opens Local Local Business-Finance Business-Finance AI, newest first within each pillar", async () => {
    const local = Array.from({length:6}, (_,i) => story(`local-${i}`, "Local News", 10+i));
    const business = Array.from({length:6}, (_,i) => story(`business-${i}`, i%2 ? "Finance" : "Business", 20+i));
    const tech = Array.from({length:3}, (_,i) => story(`tech-${i}`, "Tech", 1+i));
    await renderHomepage([...tech].reverse().concat([...business].reverse(), hero(), [...local].reverse()));
    await expand();
    expect(latestIds()).toEqual([
      "local-0","local-1","business-0","business-1","tech-0",
      "local-2","local-3","business-2","business-3","tech-1",
      "local-4","local-5","business-4","business-5","tech-2",
    ]);
    expect(container.querySelector("[data-hero-title]").dataset.heroTitle).toBe(hero().title);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/api\/articles\?limit=80$/);
    expect(sectionByTitle("Latest").querySelector("[data-section-title]").dataset.sectionDescription)
      .toBe("Recent reporting from Cheshire, business, finance and AI & tech.");
  });

  test("keeps the 36 ceiling and 15/14/7 preferred allocation with sufficient fresh supply", async () => {
    const local = Array.from({length:20}, (_,i) => story(`local-${i}`, "Local News", i+1));
    const business = Array.from({length:20}, (_,i) => story(`business-${i}`, "Business", i+21));
    const tech = Array.from({length:10}, (_,i) => story(`tech-${i}`, "Tech", i+41));
    await renderHomepage([hero(), ...local, ...business, ...tech]);
    expect(latestIds()).toHaveLength(12);
    await expand();
    expect(latestIds()).toHaveLength(36);
    expect(latestIds().filter(id=>id.startsWith("local-"))).toHaveLength(15);
    expect(latestIds().filter(id=>id.startsWith("business-"))).toHaveLength(14);
    expect(latestIds().filter(id=>id.startsWith("tech-"))).toHaveLength(7);
    expect(new Set(latestIds()).size).toBe(36);
  });

  test("missing Local supply uses fresh fallback rather than an old quota filler", async () => {
    const oldLocal = story("old-local", "Local News", 192, {content:"Short old report."});
    const freshBusiness = story("fresh-business", "Business", 1);
    const freshTech = story("fresh-tech", "Tech", 2);
    await renderHomepage([hero(), oldLocal, freshTech, freshBusiness]);
    expect(latestIds()).toEqual([freshBusiness.id, freshTech.id]);
    expect(latestIds()).not.toContain(oldLocal.id);
  });

  test("strategically eligible UK coverage remains a fresh fallback", async () => {
    const uk = story("uk-fallback", "UK News", 3);
    const business = story("business-only", "Business", 1);
    const tech = story("tech-only", "Tech", 2);
    await renderHomepage([hero(), uk, tech, business]);
    expect(latestIds()).toEqual([business.id,tech.id,uk.id]);
    expect(sectionCards("Latest").find(card=>card.dataset.cardId===uk.id)).toBeTruthy();
  });

  test("a sparse UK-only pool remains accessible without a fabricated Local opening", async () => {
    const uk = [story("uk-older", "UK News", 5),story("uk-newer", "UK News", 2)];
    await renderHomepage([hero(), ...uk]);
    expect(latestIds()).toEqual(["uk-newer","uk-older"]);
  });

  test.each([
    ["inside",168-1/3600000,true], ["exact",168,true], ["beyond",168+1/3600000,false],
    ["future",-1/3600000,false], ["61 days",61*24,false],
  ])("publication boundary %s is enforced independently of imports and promotion", async (_label,hours,allowed) => {
    const candidate=story("boundary","Finance",hours,{featured:true,force_live:true,is_priority_cheshire:true});
    await renderHomepage([hero(),candidate]);
    expect(latestIds().includes(candidate.id)).toBe(allowed);
  });

  test.each([undefined,null,""," ","not-a-date","2026-11-31T00:00:00Z","2026-11-31t00:00:00z",false,0,{}])(
    "invalid/missing publication %p cannot use current creation time", async publishedDate => {
      const candidate=story("invalid-published","Finance",1,{publishedDate,featured:true,force_live:true});
      await renderHomepage([hero(),candidate]);
      expect(latestIds()).toEqual([]);
    },
  );

  test("fresh duplicate identities and titles are not reserved by stale records", async () => {
    const fresh=story("dedupe-id","Finance",1);
    const stale={...fresh,publishedDate:new Date(now-192*3600000).toISOString()};
    const duplicateTitle={...fresh,id:"another-id",publishedDate:new Date(now-2*3600000).toISOString()};
    await renderHomepage([hero(),stale,fresh,{...fresh},duplicateTitle]);
    expect(latestIds()).toEqual([fresh.id]);
  });

  test("all-unsuitable inventory cannot bypass the editorial gates through empty-pool fallback", async () => {
    const promo=story("promo","Business",1,{title:"Best coffee machines buying guide"});
    const crime=story("crime","Business",2,{title:"Company director jailed after Crown Court trial"});
    await renderHomepage([promo,crime]);
    expect(latestIds()).toEqual([]);
  });

  test("aliases keep exclusive pillars and source category identities", async () => {
    const articles=[hero(),story("local","Local",1),story("local-two","Local News",2),
      story("tax","Tax",3),story("economy","Economy",4),story("technology","Technology",5)];
    const before=JSON.stringify(articles);
    await renderHomepage(articles);
    expect(latestIds()).toEqual(["local","local-two","tax","economy","technology"]);
    expect(JSON.stringify(articles)).toBe(before);
  });

  test("mobile retains four initial cards and preserves their prefix after expansion", async () => {
    Object.defineProperty(window,"innerWidth",{configurable:true,value:390});
    const articles=[hero(),...Array.from({length:6},(_,i)=>story(`local-${i}`,"Local News",i+1)),
      ...Array.from({length:6},(_,i)=>story(`business-${i}`,"Business",i+10)),
      ...Array.from({length:3},(_,i)=>story(`tech-${i}`,"Tech",i+20))];
    await renderHomepage(articles);
    expect(latestIds()).toEqual(["local-0","local-1","business-0","business-1"]);
    await expand();
    expect(latestIds()).toHaveLength(15);
    expect(latestIds().slice(0,5)).toEqual(["local-0","local-1","business-0","business-1","tech-0"]);
  });
});
