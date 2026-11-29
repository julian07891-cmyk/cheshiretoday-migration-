import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import PublicMetadataDefaults from "../components/PublicMetadataDefaults";
import AdvertisePage from "./AdvertisePage";

jest.mock("../utils/api", () => ({ getApiUrl: () => "https://offline.example" }));
jest.mock("../utils/trackEvent", () => ({ trackEvent: jest.fn() }));

const packages = [
  ["Local Starter", "local_starter", "£15 / 30 days"],
  ["Local Featured", "local_featured", "£29 / 30 days"],
  ["Local Partner", "local_partner", "£59 / 30 days"],
];
let container;
let root;
let originalHead;

const PAGE_URL = "https://cheshiretoday.co.uk/advertise";
const PAGE_IMAGE = "https://cheshiretoday.co.uk/images/cheshire-today-advertising.jpg";
const PAGE_TITLE = "Advertise on Cheshire Today";
const PAGE_DESCRIPTION = "Local advertising from just 50p a day. £15 paid upfront per 30-day campaign. No long-term commitment. No automatic renewal.";

function expectAdvertisingMetadata() {
  expect(document.title).toBe(PAGE_TITLE);
  const canonical = document.head.querySelectorAll('link[rel="canonical"]');
  expect(canonical).toHaveLength(1);
  expect(canonical[0].getAttribute("href")).toBe(PAGE_URL);
  const fields = {
    description: PAGE_DESCRIPTION,
    "og:type": "website", "og:url": PAGE_URL, "og:title": PAGE_TITLE,
    "og:description": PAGE_DESCRIPTION, "og:image": PAGE_IMAGE,
    "og:image:secure_url": PAGE_IMAGE, "og:image:width": "1200",
    "og:image:height": "630", "og:image:type": "image/jpeg",
    "og:image:alt": "Cheshire Today local advertising from 50p a day",
    "twitter:card": "summary_large_image", "twitter:url": PAGE_URL,
    "twitter:title": PAGE_TITLE, "twitter:description": PAGE_DESCRIPTION,
    "twitter:image": PAGE_IMAGE,
    "twitter:image:alt": "Cheshire Today local advertising from 50p a day",
  };
  Object.entries(fields).forEach(([name, value]) => {
    const tags = document.head.querySelectorAll(`meta[name="${name}"], meta[property="${name}"]`);
    expect(tags).toHaveLength(1);
    expect(tags[0].getAttribute("content")).toBe(value);
  });
}

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  originalHead = document.head.innerHTML;
  const shell = require("fs").readFileSync(require("path").join(__dirname, "../../public/index.html"), "utf8");
  document.head.innerHTML = new DOMParser().parseFromString(shell, "text/html").head.innerHTML;
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
  jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<HelmetProvider><MemoryRouter initialEntries={["/advertise"]}><PublicMetadataDefaults /><AdvertisePage /></MemoryRouter></HelmetProvider>));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  document.head.innerHTML = originalHead;
  jest.restoreAllMocks();
});

test("owns one complete advertising metadata set instead of inherited homepage tags", () => {
  expectAdvertisingMetadata();
  expect(document.head.querySelector('meta[property="fb:app_id"]').content).toBe("1265742728765482");
  expect(document.head.querySelectorAll('meta[name="robots"]')).toHaveLength(0);
  expect(global.fetch).not.toHaveBeenCalled();
});

test("metadata survives client navigation and clears when leaving the advertising route", () => {
  act(() => root.render(
    <HelmetProvider><MemoryRouter key="metadata-navigation" initialEntries={["/advertise?utm_source=facebook&fbclid=fixture"]}>
      <PublicMetadataDefaults />
      <Routes>
        <Route path="/advertise" element={<AdvertisePage />} />
        <Route path="/" element={<><Helmet defer={false}><title>Latest News | Cheshire Today</title></Helmet><Link to="/advertise?utm_source=facebook">Advertise</Link></>} />
      </Routes>
    </MemoryRouter></HelmetProvider>
  ));
  expectAdvertisingMetadata();
  act(() => button("← Back to Home").click());
  expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  expect(document.head.querySelector('link[rel="canonical"]').href).toBe("https://cheshiretoday.co.uk/");
  expect(document.head.querySelectorAll('meta[property="og:image"]')).toHaveLength(1);
  expect(document.head.querySelector('meta[property="og:image"]').content).toBe("https://cheshiretoday.co.uk/social-share.jpg");
  expect(document.head.innerHTML).not.toContain(PAGE_IMAGE);
  act(() => container.querySelector('a[href^="/advertise"]').click());
  expectAdvertisingMetadata();
  expect(document.head.innerHTML).not.toContain("fbclid");
  expect(document.head.innerHTML).not.toContain("utm_source");
  expect(global.fetch).not.toHaveBeenCalled();
});

function button(text) {
  const found = Array.from(container.querySelectorAll("button")).find(
    element => element.textContent.trim() === text);
  expect(found).toBeDefined();
  return found;
}

function reviewPackage(name) {
  act(() => button(`Enquire about ${name}`).click());
  const form = container.querySelector("form");
  const values = {
    name: "Fixture Owner", business: "Fixture Business", email: "advertiser@example.com",
    phone: "", website: "https://advertiser.example", target_area: "Cheshire", message: "Fixture creative",
  };
  Object.entries(values).forEach(([key, value]) => {
    const input = form.querySelector(`[name="${key}"]`);
    input.value = value;
    // Match browser named form controls, which jsdom does not expose consistently.
    Object.defineProperty(form, key, { configurable: true, value: input });
  });
  act(() => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  expect(global.fetch).not.toHaveBeenCalled();
  return form;
}

test("shows the three final prices and accurate upfront campaign terms", () => {
  const text = container.textContent;
  packages.forEach(([, , price]) => expect(text).toContain(price));
  expect(text).toContain("Local advertising from just 50p a day.");
  expect(text).toContain("£15 paid upfront per 30-day campaign. No long-term commitment. No automatic renewal.");
  expect(text).toContain("no VAT is currently charged");
  expect(text).toContain("Your 30 days start when the advert is approved and published");
  expect(text).not.toMatch(/£49|£99|£199|£9\.99|\/ month|most popular|advertiser dashboard|12.month/i);
  expect(global.fetch).not.toHaveBeenCalled();
});

test("retains package benefits, editorial independence and bounded Spotlight fulfilment", () => {
  const text = container.textContent;
  expect(text).toContain("Homepage or article sponsored slot, depending on availability");
  expect(text).toContain("Can appear in desktop and mobile sponsored placements");
  expect(text).toContain("One sponsored business spotlight per 30-day campaign");
  expect(text).toContain("advertiser-supplied information and an image");
  expect(text).toContain("One consolidated revision is included before publication");
  expect(text).toContain("recorded campaign impressions, clicks and CTR");
  expect(text).toContain("No impressions, leads, sales or exclusivity are guaranteed");
  expect(text).toContain("Advertising does not influence independent editorial coverage");
  expect(text).toContain("payment does not make an advert live automatically");
});

test.each(packages)("%s review and checkout retain the selected approved price", async (name, id, price) => {
  const form = reviewPackage(name);
  expect(form.textContent).toContain(`${name} — ${price}`);
  expect(form.textContent).toContain("the 30 days start when approved and published");
  await act(async () => button("Continue to secure payment").click());
  expect(global.fetch).toHaveBeenCalledTimes(1);
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe("https://offline.example/api/advertising/checkout");
  expect(options.method).toBe("POST");
  expect(JSON.parse(options.body)).toMatchObject({ package_id: id, tier: name, package_price: price });
  // No checkout URL is supplied: the fixture cannot navigate to a real payment page.
  expect(form.textContent).toContain("Could not start advertising checkout");
});

test.each(packages)("%s enquiry carries the same price without charging", async (name, id, price) => {
  reviewPackage(name);
  await act(async () => button("Send enquiry instead").click());
  expect(global.fetch).toHaveBeenCalledTimes(1);
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe("https://offline.example/api/leads/advertise");
  expect(JSON.parse(options.body)).toMatchObject({ package_id: id, tier: name, package_price: price });
  expect(container.textContent).toContain("Enquiry sent");
});

test("closing the form restores normal page scrolling", () => {
  act(() => button("Enquire about Local Starter").click());
  expect(document.body.style.overflow).toBe("hidden");
  act(() => container.querySelector('[aria-label="Close"]').click());
  expect(container.querySelector("form")).toBeNull();
  expect(document.body.style.overflow).toBe("");
});
