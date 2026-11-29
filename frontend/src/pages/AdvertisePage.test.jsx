import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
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

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
  jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<MemoryRouter><AdvertisePage /></MemoryRouter>));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  jest.restoreAllMocks();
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
