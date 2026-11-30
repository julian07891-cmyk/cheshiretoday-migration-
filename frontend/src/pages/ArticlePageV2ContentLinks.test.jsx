import { autoLinkContent } from "./ArticlePageV2";
import { FEATURES } from "../config/features";

jest.mock("react-helmet-async", () => ({ Helmet: ({ children }) => <>{children}</> }));
jest.mock("../services/articleViewTracking", () => ({ loadPublicArticle: jest.fn() }));
jest.mock("../config/contextualRecommendations", () => ({
  normaliseContextualCategory: jest.fn(),
  selectContextualRecommendation: jest.fn(),
}));
jest.mock("../components/NewsHeader", () => () => null);
jest.mock("../components/NewsFooter", () => () => null);
jest.mock("../components/FestiveTheme", () => () => null);
jest.mock("../components/RelatedArticles", () => () => null);
jest.mock("../components/SubscribeSection", () => () => null);
jest.mock("../components/JobsWidget", () => ({ SubscribeInlineBanner: () => null }));
jest.mock("../components/CompactArticleCard", () => () => null);
jest.mock("../components/homepage/TextHeadlineStrip", () => () => null);
jest.mock("../components/homepage/SectionHeader", () => () => null);
jest.mock("../components/monetisation/ContextualRecommendationCard", () => () => null);
jest.mock("../components/SponsoredPlacement", () => () => null);
jest.mock("../components/ui/toaster", () => ({ Toaster: () => null }));
jest.mock("../hooks/use-toast.js", () => ({ toast: jest.fn() }));

describe("article content named external links", () => {
  test.each(["https", "http"])("renders a valid named %s link", (protocol) => {
    const html = autoLinkContent(
      `[Council survey](${protocol}://www.wilmslowtowncouncil.gov.uk/residentssurvey)`,
      "Local News"
    );

    expect(html).toContain(
      `<a href="${protocol}://www.wilmslowtowncouncil.gov.uk/residentssurvey" target="_blank" rel="nofollow noopener noreferrer"`
    );
    expect(html).toContain(">Council survey</a>");
  });

  test.each(["javascript:alert(1)", "data:text/html,hello"])(
    "does not link an unsafe %s target",
    (target) => {
      const html = autoLinkContent(`[Unsafe link](${target})`, "Local News");

      expect(html).not.toContain("<a ");
      expect(html).toContain("[Unsafe link]");
    }
  );

  test("keeps raw HTML escaped and escapes named-link labels", () => {
    const html = autoLinkContent(
      `<script>alert(1)</script> [<img src=x onerror=alert(1)>](https://example.com)`,
      "Local News"
    );

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&lt;</a>");
  });

  test("leaves malformed named-link syntax as safe plain text", () => {
    const html = autoLinkContent("Read [the survey](not a URL", "Local News");

    expect(html).not.toContain("<a ");
    expect(html).toContain("Read [the survey](not a URL");
  });

  test("does not mistake ordinary online-will prose for will-writing intent", () => {
    const html = autoLinkContent(
      "Completing the residents' survey online will take only a few minutes.",
      "Local News"
    );

    expect(html).not.toContain("best-online-will-writing-services-uk");
    expect(html).toContain("survey online will take only a few minutes");
  });

  test("preserves specific will-writing guide links", () => {
    const html = autoLinkContent("The service offers regulated will writing.", "Business");

    expect(html).toContain("best-online-will-writing-services-uk");
  });

  test("preserves ordinary imported article paragraphs", () => {
    expect(autoLinkContent("First paragraph.\n\nSecond paragraph.", "Local News")).toBe(
      "<p>First paragraph.</p><p>Second paragraph.</p>"
    );
  });

  test("renders the Wilmslow Residents' Survey link exactly", () => {
    const html = autoLinkContent(
      "[Complete the Wilmslow Residents’ Survey](https://www.wilmslowtowncouncil.gov.uk/residentssurvey)",
      "Local News"
    );

    expect(html).toContain(
      '<a href="https://www.wilmslowtowncouncil.gov.uk/residentssurvey" target="_blank" rel="nofollow noopener noreferrer"'
    );
    expect(html).toContain(">Complete the Wilmslow Residents’ Survey</a>");
  });
});

describe.each([true, false])("bare editorial URLs with inline guides %s", (guidesEnabled) => {
  const originalGuideFlag = FEATURES.ARTICLE_INLINE_GUIDES_ENABLED;
  const renderBody = (text) => {
    const body = document.createElement("div");
    body.innerHTML = autoLinkContent(text, "Business");
    return body;
  };

  beforeEach(() => { FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = guidesEnabled; });
  afterEach(() => { FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = originalGuideFlag; });

  test.each([
    ["https://www.pettypool.org.uk/our-charity/project-learn-hive/", "https://www.pettypool.org.uk/our-charity/project-learn-hive/"],
    ["http://example.org/appeal", "http://example.org/appeal"],
    ["www.example.org/appeal", "https://www.example.org/appeal"],
    ["HTTPS://example.org/appeal", "HTTPS://example.org/appeal"],
    ["https://cheshiretoday.co.uk/article/123/local-story", "https://cheshiretoday.co.uk/article/123/local-story"],
  ])("makes %s clickable exactly once", (text, href) => {
    const body = renderBody(text);
    const links = body.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe(href);
    expect(links[0].textContent).toBe(text);
    expect(links[0].target).toBe("_blank");
    expect(links[0].rel).toBe("nofollow noopener noreferrer");
    expect(links[0].querySelector("a")).toBeNull();
  });

  test.each([
    ["Visit https://example.org/help.", "https://example.org/help"],
    ["Visit (https://example.org/help).", "https://example.org/help"],
    ["Visit https://example.org/a_(b(c)).", "https://example.org/a_(b(c))"],
    ["See [https://example.org/a(b)].", "https://example.org/a(b)"],
    ["Visit https://example.org/help, then continue.", "https://example.org/help"],
    ["Read “https://example.org/help”.", "https://example.org/help"],
    ["Visit https://example.org/search?q=Cheshire%20Today&sort=new#results!", "https://example.org/search?q=Cheshire%20Today&sort=new#results"],
    ["Read https://example.org/search?ids=1,2&x=(one).", "https://example.org/search?ids=1,2&x=(one)"],
    ["Read https://example.org/King's_Garden for details.", "https://example.org/King's_Garden"],
    ["Read https://example.org/search?q=O'Reilly&sort=new for details.", "https://example.org/search?q=O'Reilly&sort=new"],
    ["Read https://example.org/King’s_Garden for details.", "https://example.org/King’s_Garden"],
    ["Read https://example.org/search?q=O’Reilly&sort=new for details.", "https://example.org/search?q=O’Reilly&sort=new"],
    ["Details:https://example.org/help", "https://example.org/help"],
    ["More details:http://example.org/help.", "http://example.org/help"],
    ["Website:www.example.org/help.", "https://www.example.org/help"],
    ["Read 'https://example.org/King's_(Garden)'.", "https://example.org/King's_(Garden)"],
    ["Read ‘https://example.org/King’s_(Garden)’.", "https://example.org/King’s_(Garden)"],
    ["Details:https://example.org/a_(b(c))?name=O'Reilly&year=2026.", "https://example.org/a_(b(c))?name=O'Reilly&year=2026"],
  ])("preserves URL boundaries and surrounding prose: %s", (text, href) => {
    const body = renderBody(text);
    expect(body.querySelectorAll("a")).toHaveLength(1);
    expect(body.querySelector("a").getAttribute("href")).toBe(href);
    expect(body.textContent).toBe(text);
  });

  test("does not double-link Markdown labels, destinations or repeated URLs", () => {
    const body = renderBody("[https://example.org/a](https://example.org/a) https://example.org/a");
    expect(body.querySelectorAll("a")).toHaveLength(2);
    expect(body.querySelectorAll("a a")).toHaveLength(0);
    expect([...body.querySelectorAll("a")].map(a => a.getAttribute("href")))
      .toEqual(["https://example.org/a", "https://example.org/a"]);
  });

  test("protects bare URLs from contextual guide keyword replacement", () => {
    const body = renderBody("https://example.org/quickbooks?tool=mailchimp QuickBooks can support bookkeeping.");
    expect(body.querySelectorAll('a[href="https://example.org/quickbooks?tool=mailchimp"]')).toHaveLength(1);
    expect(body.querySelectorAll('a[href="/guides/best-accounting-software-uk"]'))
      .toHaveLength(guidesEnabled ? 1 : 0);
    expect(body.querySelectorAll("a a")).toHaveLength(0);
  });

  test("preserves Markdown and contextual links beside apostrophe and colon URLs", () => {
    const href = "https://example.org/King's_Garden?q=O'Reilly&tool=quickbooks";
    const body = renderBody(`[Named appeal](${href}) Details:${href} QuickBooks can support bookkeeping.`);
    expect(body.querySelectorAll(`a[href="${href}"]`)).toHaveLength(2);
    expect(body.querySelectorAll('a[href="/guides/best-accounting-software-uk"]'))
      .toHaveLength(guidesEnabled ? 1 : 0);
    expect(body.querySelectorAll("a a")).toHaveLength(0);
  });

  test.each([
    "javascript:alert(1)", "data:text/html,hello", "ftp://www.example.org/a",
    "javascript:https://example.org/a", "person@www.example.org", "https://",
    "https://?missing-host", "https://user:password@example.org/private", "www.",
    "[Unsafe](javascript:https://example.org/a)",
    "[https://example.org/a](/article/local)",
    "JaVaScRiPt:https://example.org/a", "Read javascript:https://example.org/a",
    "data:https://example.org/a", "vbscript:https://example.org/a",
    "file:https://example.org/a", "ftp:https://example.org/a",
    "mailto:https://example.org/a", "https:https://example.org/a",
    "Details:https://user:password@example.org/private",
    "Details:https://", "Details:https://?missing-host",
  ])("leaves unsafe, malformed or unsupported syntax inactive: %s", (text) => {
    expect(renderBody(text).querySelectorAll("a")).toHaveLength(0);
  });

  test("keeps raw HTML inert and escapes query-string attributes", () => {
    const body = renderBody('<img src=x onerror=alert(1)> <a href="https://example.org/raw" onclick="alert(1)">Raw</a> https://example.org/search?a=1&b=%22hello%22');
    expect(body.querySelector("img, script, [onclick], [onerror]")).toBeNull();
    expect(body.querySelectorAll("a")).toHaveLength(1);
    expect(body.querySelector("a").getAttribute("href"))
      .toBe("https://example.org/search?a=1&b=%22hello%22");
    expect(body.textContent).toContain('href="https://example.org/raw"');
  });

  test("escapes apostrophes in generated attributes without enabling event handlers", () => {
    const href = "https://example.org/search?q='onmouseover='alert(1)&name=O'Reilly";
    const body = renderBody(`Details:${href} <img src=x onerror=alert(1)>`);
    expect(body.querySelectorAll("a")).toHaveLength(1);
    expect(body.querySelector("a").getAttribute("href")).toBe(href);
    expect(body.querySelector("a").rel).toBe("nofollow noopener noreferrer");
    expect(body.querySelector("img, script, [onclick], [onmouseover], [onerror]")).toBeNull();
  });

  test("keeps placeholder-like text and replacement metacharacters literal", () => {
    const body = renderBody("\uE000CT_NAMED_LINK_0\uE001 [$&](https://example.org/a) https://example.org/b");
    expect(body.querySelectorAll("a")).toHaveLength(2);
    expect(body.querySelector("a").textContent).toBe("$&");
    expect(body.textContent).toContain("\uE000CT_NAMED_LINK_0\uE001");
  });

  test("preserves existing paragraph and single-line-break structure", () => {
    const body = renderBody("First paragraph.\n\nSecond https://example.org/a\ncontinues.");
    expect(body.textContent).toBe("First paragraph.Second https://example.org/acontinues.");
    expect(body.querySelectorAll("p")).toHaveLength(guidesEnabled ? 2 : 0);
    expect(body.querySelectorAll("br")).toHaveLength(guidesEnabled ? 1 : 3);
  });

  test("gives long visible URLs an anywhere-wrapping rule for narrow mobile containers", () => {
    const href = `https://example.org/${"very-long-unbroken-path".repeat(30)}`;
    const body = renderBody(href);
    body.style.width = "358px";
    expect(body.querySelector("a")).not.toBeNull();
    expect(body.querySelector("a").classList.contains("[overflow-wrap:anywhere]")).toBe(true);
    expect(body.querySelector("a").getAttribute("href")).toBe(href);
    expect(body.textContent).toBe(href);
  });
});

describe.each(["Local News", "Business"])("automatic guide relevance in %s", (pillar) => {
  const courierGuide = "/guides/best-parcel-courier-services-small-business-uk";
  const hostingGuide = "/guides/best-web-hosting-small-business-uk";
  const originalGuideFlag = FEATURES.ARTICLE_INLINE_GUIDES_ENABLED;
  const renderBody = (text) => {
    const body = document.createElement("div");
    body.innerHTML = autoLinkContent(text, pillar);
    return body;
  };

  beforeEach(() => { FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = true; });
  afterEach(() => { FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = originalGuideFlag; });

  test.each([
    "A delivery area is proposed for commercial vehicles.",
    "The university reviewed its course delivery model.",
    "Residents received an emergency food parcel.",
    "The charity is hosting quiz nights.",
    "The role covers delivery of the technology migration.",
  ])("does not monetise ambiguous prose: %s", (text) => {
    const body = renderBody(text);
    expect(body.querySelectorAll("a")).toHaveLength(0);
    expect(body.textContent).toBe(text);
  });

  test.each([
    ["courier", courierGuide],
    ["parcel service", courierGuide],
    ["parcel services", courierGuide],
    ["parcel-service", courierGuide],
    ["parcel delivery", courierGuide],
    ["parcel-delivery", courierGuide],
    ["shipping", courierGuide],
    ["fulfilment", courierGuide],
    ["fulfillment", courierGuide],
    ["multi-carrier", courierGuide],
    ["web hosting", hostingGuide],
    ["web-hosting", hostingGuide],
    ["hosting provider", hostingGuide],
    ["hosting providers", hostingGuide],
    ["hosting-provider", hostingGuide],
    ["hosting-providers", hostingGuide],
  ])("retains the existing guide destination for %s", (phrase, href) => {
    const text = `Compare ${phrase} options for a small business.`;
    const body = renderBody(text);
    expect(body.querySelectorAll("a")).toHaveLength(1);
    expect(body.querySelector("a").getAttribute("href")).toBe(href);
    expect(body.querySelector("a a")).toBeNull();
    expect(body.textContent).toBe(text);
  });

  test("keeps the published Speedy Freight logistics control linked", () => {
    // Published 13 November 2026; excerpts retain an earlier ambiguous mention.
    // https://cheshiretoday.co.uk/article/6af6a7bb68f05c2770f96782/knutsford-based-speedy-freight-wins-national-customer-service-award
    const text = "fixed delivery model.\n\nSpeedy Freight provides same-day courier and wider logistics services to businesses.";
    const body = renderBody(text);
    expect(body.querySelectorAll(`a[href="${courierGuide}"]`)).toHaveLength(1);
    expect(body.querySelector("a").textContent).toBe("courier");
    expect(body.querySelectorAll("p")).toHaveLength(2);
    expect(body.textContent).toBe(text.replace("\n\n", ""));
  });

  test("deduplicates specific courier and hosting phrases by destination", () => {
    const body = renderBody("Parcel services, courier and parcel delivery. Web hosting and hosting providers.");
    expect(body.querySelectorAll(`a[href="${courierGuide}"]`)).toHaveLength(1);
    expect(body.querySelectorAll(`a[href="${hostingGuide}"]`)).toHaveLength(1);
    expect(body.querySelectorAll("a")).toHaveLength(2);
  });
});

test.each([["AI & Tech", 3], ["Local News", 4], ["Business", 4]])(
  "automatic guide caps and deduplication remain unchanged for %s",
  (pillar, maximum) => {
    const originalGuideFlag = FEATURES.ARTICLE_INLINE_GUIDES_ENABLED;
    FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = true;
    try {
      const body = document.createElement("div");
      body.innerHTML = autoLinkContent(
        "Council tax, bookkeeping, email marketing, domain registration, web hosting, website builders, virtual office, self storage, will writing, courier and ISO certification.",
        pillar
      );
      const destinations = [...body.querySelectorAll("a")].map((a) => a.getAttribute("href"));
      expect(destinations).toHaveLength(maximum);
      expect(new Set(destinations).size).toBe(maximum);
    } finally {
      FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = originalGuideFlag;
    }
  }
);

test.each([true, false])("authored guide links survive relevance filtering with commercial flag %s", (enabled) => {
  const originalGuideFlag = FEATURES.ARTICLE_INLINE_GUIDES_ENABLED;
  FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = enabled;
  try {
    const href = "https://cheshiretoday.co.uk/guides/best-parcel-courier-services-small-business-uk";
    const body = document.createElement("div");
    body.innerHTML = autoLinkContent(`[delivery area](${href}) Hosting quiz nights.`, "Local News");
    expect(body.querySelectorAll("a")).toHaveLength(1);
    expect(body.querySelector("a").getAttribute("href")).toBe(href);
    expect(body.querySelector("a").textContent).toBe("delivery area");
    expect(body.querySelector("a").rel).toBe("nofollow noopener noreferrer");
    expect(body.querySelector("a a")).toBeNull();
  } finally {
    FEATURES.ARTICLE_INLINE_GUIDES_ENABLED = originalGuideFlag;
  }
});
