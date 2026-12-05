import React, { act } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { createRoot } from "react-dom/client";
import CategoryPage from "./CategoryPage";
import LocationPage from "./LocationPage";
import { CATEGORY_HUBS } from "../config/publicHubs";
import {
  getDisplayCategoryForPillar,
  getPrimaryPillar,
  passesEditorialPolicy,
} from "../utils/editorialPolicy";

jest.mock("./NewsHeader", () => () => <header>Cheshire Today</header>);
jest.mock("./NewsFooter", () => () => <footer>Footer</footer>);
jest.mock("./ui/button", () => ({
  Button: ({ children, ...props }) => <button {...props}>{children}</button>,
}));
jest.mock("./ui/badge", () => ({
  Badge: ({ children }) => <span>{children}</span>,
}));
jest.mock("./ui/toaster", () => ({
  Toaster: () => null,
}));
jest.mock("react-helmet-async", () => ({
  HelmetProvider: ({ children }) => <>{children}</>,
  Helmet: ({ children }) => <>{children}</>,
}));

const publicArticle = {
  id: "6a619fe3d25f3963602b219a",
  articleId: "6a619fe3d25f3963602b219a",
  slug: "cheshire-investment",
  title: "Cheshire investment creates new jobs",
  summary: "A useful public summary.",
  content: "A useful public article.",
  category: "Business",
  source: "Cheshire Today",
  image: "https://example.com/image.jpg",
  publishedDate: "2026-07-23T09:00:00Z",
};

let container;
let root;

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
});

const renderRoute = async (path, pattern, element) => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={pattern} element={element} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  jest.restoreAllMocks();
});

test("supported category renders articles and self-canonical metadata", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ articles: [publicArticle], total: 1 }),
  });

  await renderRoute(
    "/category/business",
    "/category/business",
    <CategoryPage categorySlug="business" />
  );

  expect(container.textContent).toContain(publicArticle.title);
  expect(container.querySelector("h1")?.textContent).toBe("Business");
  expect(container.querySelector('link[rel="canonical"]')?.href).toBe(
    "https://cheshiretoday.co.uk/category/business"
  );
});

test("supported location renders articles and self-canonical metadata", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ articles: [publicArticle], total: 1 }),
  });

  await renderRoute("/chester", "/:location", <LocationPage />);

  expect(container.textContent).toContain(publicArticle.title);
  expect(container.querySelector("h1")?.textContent.trim()).toBe("Chester News");
  expect(container.querySelector('link[rel="canonical"]')?.href).toBe(
    "https://cheshiretoday.co.uk/chester"
  );
});

test('category cards display an alias label without changing the canonical query or article destination', async () => {
  const article = Object.freeze({ ...publicArticle, category: 'Property & Tax' });
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ articles: [article], total: 1 }) });
  await renderRoute('/category/finance', '/category/finance', <CategoryPage categorySlug="finance" />);
  expect(global.fetch.mock.calls[0][0]).toContain('category=Finance&limit=30');
  expect(container.querySelector('article').textContent).toContain('Finance');
  expect(container.querySelector('article').textContent).not.toContain('Property & Tax');
  expect(article.category).toBe('Property & Tax');
  expect(container.querySelector('link[rel="canonical"]').href).toBe('https://cheshiretoday.co.uk/category/finance');
});

test('town cards change only the category text, not their source data or town query', async () => {
  const article = Object.freeze({ ...publicArticle, category: 'Technology' });
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ articles: [article], total: 1 }) });
  await renderRoute('/chester', '/:location', <LocationPage />);
  expect(container.querySelector('[data-testid="location-article-' + article.id + '"]').textContent).toContain('AI & Tech');
  expect(article.category).toBe('Technology');
  expect(global.fetch.mock.calls[0][0]).toContain('/api/articles/location/chester?limit=30');
});

test("empty supported category renders an explicit empty state", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ articles: [], total: 0 }),
  });

  await renderRoute(
    "/category/finance",
    "/category/finance",
    <CategoryPage categorySlug="finance" />
  );

  expect(container.textContent).toContain(
    "No public articles are currently available for Finance"
  );
  expect(container.textContent).not.toContain("Latest News");
});

test("displayed count and cards reflect editorial filtering", async () => {
  const filteredArticle = {
    ...publicArticle,
    id: "6a619fe3d25f3963602b219b",
    articleId: "6a619fe3d25f3963602b219b",
    title: "Police investigate a burglary",
  };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      articles: [publicArticle, filteredArticle],
      total: 2,
    }),
  });

  await renderRoute(
    "/category/business",
    "/category/business",
    <CategoryPage categorySlug="business" />
  );

  expect(container.textContent).toContain("1 public articles");
  expect(container.querySelectorAll("article")).toHaveLength(1);
  expect(container.textContent).not.toContain(filteredArticle.title);
});

test("all filtered articles produce a zero count and explicit empty state", async () => {
  const filteredArticle = {
    ...publicArticle,
    title: "Police investigate a burglary",
  };
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ articles: [filteredArticle], total: 1 }),
  });

  await renderRoute(
    "/category/business",
    "/category/business",
    <CategoryPage categorySlug="business" />
  );

  expect(container.textContent).toContain("0 public articles");
  expect(container.querySelectorAll("article")).toHaveLength(0);
  expect(container.textContent).toContain(
    "No public articles are currently available for Business"
  );
});

test("article image uses the article title as accessible alt text", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ articles: [publicArticle], total: 1 }),
  });

  await renderRoute(
    "/category/business",
    "/category/business",
    <CategoryPage categorySlug="business" />
  );

  expect(container.querySelector("article img")?.getAttribute("alt")).toBe(
    publicArticle.title
  );
});

test("public category labels and stable URLs match the approved taxonomy", () => {
  expect(
    CATEGORY_HUBS.map(
      ({ slug, label, canonicalCategory, aliases }) => ({
        slug,
        label,
        canonicalCategory,
        aliases,
      })
    )
  ).toEqual([
    {
      slug: "local-news",
      label: "Local",
      canonicalCategory: "Local News",
      aliases: ["Local"],
    },
    {
      slug: "uk-news",
      label: "UK",
      canonicalCategory: "UK News",
      aliases: ["UK"],
    },
    {
      slug: "business",
      label: "Business",
      canonicalCategory: "Business",
      aliases: ["Economy", "Economic"],
    },
    {
      slug: "finance",
      label: "Finance",
      canonicalCategory: "Finance",
      aliases: ["Tax", "Property", "Property & Tax", "Money"],
    },
    {
      slug: "ai-tech",
      label: "AI & Tech",
      canonicalCategory: "AI & Tech",
      aliases: ["AI", "Tech", "Technology"],
    },
  ]);
});

test.each([
  ["Finance", "Finance"],
  ["Tax", "Finance"],
  ["Property", "Finance"],
  ["Property & Tax", "Finance"],
  ["Money", "Finance"],
  ["Business", "Business"],
  ["Economy", "Business"],
  ["Economic", "Business"],
  ["AI & Tech", "AI & Tech"],
  ["AI", "AI & Tech"],
  ["Tech", "AI & Tech"],
  ["Technology", "AI & Tech"],
])("%s remains in its specialist homepage pillar despite UK scope", (category, expected) => {
  const article = { category, scope: "uk", title: "A national update" };
  expect(getPrimaryPillar(article)).toBe(expected);
  expect(getDisplayCategoryForPillar(article)).toBe(expected);
});

test("Local and UK use their reader-facing labels", () => {
  expect(getDisplayCategoryForPillar({ category: "Local News" })).toBe("Local");
  expect(getDisplayCategoryForPillar({ category: "UK News" })).toBe("UK");
});

test("generic Science is not classified as AI & Tech automatically", () => {
  expect(
    getPrimaryPillar({
      category: "Science",
      scope: "uk",
      title: "National research update",
    })
  ).toBe("UK");
});

describe("noncriminal financial court approvals", () => {
  const approval = {
    ...publicArticle,
    category: "Finance",
    title: "Coventry Building Society takeover of Co-op Bank approved by High Court – what it means for your savings and more",
    summary: "The takeover has been approved by the High Court, with the legal transfer due on 1 January.",
  };

  test.each([null, "The High Court approved the transfer of the bank's business. Savings and current accounts will transfer on the agreed date."])(
    "a banking approval remains eligible with body %p", content => {
      expect(passesEditorialPolicy({ ...approval, content })).toBe(true);
    },
  );

  test.each([
    "A director was jailed after the takeover.",
    "Police arrested a suspect connected with the bank.",
    "A fraud prosecution followed the transaction.",
    "The transaction is part of a criminal case.",
    "The court considered bribery allegations.",
    "A victim reported a scam to the bank.",
    "The director was guilty of money laundering.",
    "The report describes a sexual assault.",
    "The Crown Court heard the case.",
  ])("financial approval cannot rescue independent criminal evidence: %s", content => {
    expect(passesEditorialPolicy({ ...approval, content })).toBe(false);
  });

  test.each(["Court", "Police", "Crime"])("publisher label %s remains protected", category => {
    expect(passesEditorialPolicy({ ...approval, category, content: null })).toBe(false);
  });

  test("a Finance label and incidental takeover mention do not exempt generic court reporting", () => {
    expect(passesEditorialPolicy({
      ...approval,
      title: "Court hears case concerning a former bank employee",
      summary: "The report also mentions a recent bank takeover.",
      content: null,
    })).toBe(false);
  });

  test("existing non-court commercial litigation remains eligible", () => {
    expect(passesEditorialPolicy({
      ...approval,
      title: "FedEx sues for tariff refunds",
      summary: "The company seeks repayment of import tariffs.",
      content: null,
    })).toBe(true);
  });

  test.each([
    ["High Court refuses approval for bank takeover", "The proposed transaction was rejected."],
    ["High Court approves bank transfer in divorce settlement", "Funds move between personal accounts."],
    ["Bank takeover was not approved by High Court", "The application was refused."],
    ["High Court has approved no bank merger", "The applications remain undecided."],
    ["Bank merger expected to be approved by High Court", "The hearing is scheduled for next month."],
  ])("reviewer boundary: no affirmative corporate approval in %s", (title, summary) => {
    expect(passesEditorialPolicy({ ...approval, title, summary, content: null })).toBe(false);
  });

  test.each([
    "Separately, the court considered allegations of embezzlement against a former director.",
    "The court approved the transfer, while another court considered allegations of embezzlement.",
    "Separately, a former director sought court approval for an asset transfer involving alleged embezzlement.",
  ])("reviewer boundary: an approval cannot erase an unrelated court clause: %s", content => {
    expect(passesEditorialPolicy({ ...approval, content })).toBe(false);
  });

  test("a noncriminal research trial is not silently exempted by this bounded change", () => {
    expect(passesEditorialPolicy({
      ...approval,
      title: "Family cuts home energy bills after retrofit",
      summary: "The scheme tests financing for home improvements.",
      content: "The trial involves solar panels and battery storage.",
    })).toBe(false);
  });

  test("Finance hub admits the corporate approval but still hides criminal court reporting", async () => {
    const criminal = { ...approval, id: "criminal-control", title: "Bank director jailed after Crown Court trial" };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ articles: [{ ...approval, content: null }, criminal], total: 2 }),
    });
    await renderRoute("/category/finance", "/category/finance", <CategoryPage categorySlug="finance" />);
    expect(container.textContent).toContain(approval.title);
    expect(container.textContent).not.toContain(criminal.title);
    expect(container.textContent).toContain("1 public articles");
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
