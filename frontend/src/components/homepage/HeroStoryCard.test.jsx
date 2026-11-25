import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import HeroStoryCard from "./HeroStoryCard";

const props = {
  image: "/lead.jpg", category: "Local News", town: "Wilmslow",
  headline: "Cheshire council announces new library investment",
  publishedTime: "2026-09-28T08:00:00Z", readTime: 3,
  url: "/article/lead/library-investment",
};
let container;
let root;
beforeAll(() => { global.IS_REACT_ACT_ENVIRONMENT = true; });
beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const render = (overrides = {}) => act(() => root.render(
  <MemoryRouter><HeroStoryCard {...props} {...overrides} /></MemoryRouter>
));
const loadImage = (width, height) => {
  const image = container.querySelector("img");
  const source = image.getAttribute("src");
  // A browser resets intrinsic dimensions while a different source is pending.
  Object.defineProperties(image, {
    naturalWidth: { configurable: true, get: () => image.getAttribute("src") === source ? width : 0 },
    naturalHeight: { configurable: true, get: () => image.getAttribute("src") === source ? height : 0 },
  });
  act(() => image.dispatchEvent(new Event("load")));
  return image;
};

test("retains one link, one headline and unchanged editorial metadata", () => {
  render();
  expect(container.querySelectorAll("a")).toHaveLength(1);
  expect(container.querySelector("a").getAttribute("href")).toBe(props.url);
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  expect(container.querySelector("h1").textContent).toBe(props.headline);
  for (const text of ["Local News", "Wilmslow", "28 September 2026", "3 min read"]) {
    expect(container.textContent).toContain(text);
  }
});

test("preserves image identity, crop, eager loading and high fetch priority", () => {
  render();
  const img = container.querySelector("img");
  for (const [name, value] of Object.entries({ src: props.image, alt: props.headline,
    loading: "eager", fetchpriority: "high", decoding: "sync", width: "1200", height: "675" })) {
    expect(img.getAttribute(name)).toBe(value);
  }
  expect(img.classList.contains("object-cover")).toBe(true);
  expect(img.parentElement.classList.contains("aspect-[21/10]")).toBe(true);
  expect(img.parentElement.classList.contains("md:aspect-[4/3]")).toBe(true);
});

test("uses desktop-only visual reordering without duplicate markup or changing DOM order", () => {
  render();
  const link = container.querySelector("a");
  const image = container.querySelector("img").parentElement;
  const text = container.querySelector("h1").parentElement;
  expect(link.classList.contains("lg:flex")).toBe(true);
  expect(link.classList.contains("lg:flex-col")).toBe(true);
  expect(link.children[0]).toBe(image);
  expect(link.children[1]).toBe(text);
  expect(text.classList.contains("lg:order-first")).toBe(true);
  for (const name of ["mt-5", "lg:mt-0", "lg:mb-5"]) {
    expect(text.classList.contains(name)).toBe(true);
  }
});

test("missing image retains text and does not add an image spacing gap", () => {
  render({ image: null });
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  const text = container.querySelector("h1").parentElement;
  expect(text.classList.contains("mt-5")).toBe(false);
  expect(text.classList.contains("lg:mb-5")).toBe(false);
});

test("image failure hides the image and removes image-dependent spacing", () => {
  render();
  act(() => container.querySelector("img").dispatchEvent(new Event("error")));
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("a").getAttribute("href")).toBe(props.url);
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  expect(container.querySelector("h1").parentElement.classList.contains("lg:mb-5")).toBe(false);
});

test("uses the full-width 640x800 portrait ratio only below the tablet breakpoint", () => {
  render();
  const image = loadImage(640, 800);
  expect(image.classList.contains("object-contain")).toBe(true);
  expect(image.classList.contains("object-center")).toBe(true);
  expect(image.classList.contains("md:object-cover")).toBe(true);
  expect(image.classList.contains("h-full")).toBe(true);
  expect(image.classList.contains("w-full")).toBe(true);
  expect(image.classList.contains("group-hover:scale-[1.025]")).toBe(false);
  expect(image.classList.contains("md:group-hover:scale-[1.025]")).toBe(true);
  expect(image.parentElement.classList.contains("aspect-[var(--hero-image-ratio)]")).toBe(true);
  expect(image.parentElement.style.getPropertyValue("--hero-image-ratio")).toBe("640 / 800");
  expect(image.getAttribute("width")).toBe("640");
  expect(image.getAttribute("height")).toBe("800");
  expect(image.parentElement.classList.contains("group-hover:scale-[1.025]")).toBe(true);
  expect(image.parentElement.classList.contains("md:group-hover:scale-100")).toBe(true);
  expect(image.parentElement.classList.contains("md:aspect-[4/3]")).toBe(true);
  expect(image.parentElement.classList.contains("bg-slate-100")).toBe(true);
  expect(image.parentElement.classList.contains("dark:bg-gray-800")).toBe(true);
  const shade = image.parentElement.querySelector('[aria-hidden="true"]');
  expect(shade.classList.contains("hidden")).toBe(true);
  expect(shade.classList.contains("md:block")).toBe(true);
});

test.each([[1200, 675], [800, 800], [0, 0]])(
  "preserves cover rendering for landscape, square or unknown dimensions (%s x %s)", (width, height) => {
    render();
    const image = loadImage(width, height);
    expect(image.classList.contains("object-contain")).toBe(false);
    expect(image.classList.contains("object-cover")).toBe(true);
    expect(image.classList.contains("h-full")).toBe(true);
    expect(image.classList.contains("w-full")).toBe(true);
    expect(image.parentElement.querySelector('[aria-hidden="true"]').classList.contains("hidden")).toBe(false);
  }
);

test("does not carry portrait positioning over to a different image source", () => {
  render();
  expect(loadImage(640, 800).classList.contains("object-contain")).toBe(true);
  render({ image: "/landscape.jpg" });
  expect(container.querySelector("img").classList.contains("object-contain")).toBe(false);
  expect(container.querySelector("img").parentElement.style.getPropertyValue("--hero-image-ratio")).toBe("");
  expect(loadImage(1200, 675).classList.contains("object-contain")).toBe(false);
});

test("a failed portrait still hides safely without losing the article link or headline", () => {
  render();
  const image = loadImage(640, 800);
  act(() => image.dispatchEvent(new Event("error")));
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("a").getAttribute("href")).toBe(props.url);
  expect(container.querySelector("h1").textContent).toBe(props.headline);
  expect(container.querySelector("h1").parentElement.classList.contains("mt-5")).toBe(false);
});

test("reserves a supplied portrait ratio before the image loads", () => {
  render({ imageWidth: 640, imageHeight: 800 });
  const image = container.querySelector("img");
  expect(image.parentElement.style.getPropertyValue("--hero-image-ratio")).toBe("640 / 800");
  expect(image.getAttribute("width")).toBe("640");
  expect(image.getAttribute("height")).toBe("800");
});

test("reads known browser dimensions before paint without waiting for a load event", () => {
  const width = jest.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(640);
  const height = jest.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(800);
  try {
    render();
    expect(container.querySelector("img").parentElement.style.getPropertyValue("--hero-image-ratio")).toBe("640 / 800");
  } finally {
    width.mockRestore();
    height.mockRestore();
  }
});

test("ignores invalid supplied dimensions and keeps the existing fallback", () => {
  render({ imageWidth: 0, imageHeight: Infinity });
  expect(container.querySelector("img").parentElement.classList.contains("aspect-[21/10]")).toBe(true);
  expect(container.querySelector("img").getAttribute("width")).toBe("1200");
});

test.each([[640, 800], [600, 900], [1200, 675]])(
  "keeps the supplied frame ratio across uncached loading: %s x %s", (width, height) => {
    render({ imageWidth: width, imageHeight: height });
    const frame = container.querySelector("img").parentElement;
    const ratio = frame.style.getPropertyValue("--hero-image-ratio");
    const portrait = height > width;
    expect(ratio).toBe(portrait ? `${width} / ${height}` : "");
    expect(container.querySelector('img').naturalWidth).toBe(0);
    loadImage(width, height);
    expect(frame.style.getPropertyValue("--hero-image-ratio")).toBe(ratio);
    expect(frame.classList.contains('aspect-[21/10]')).toBe(!portrait);
    expect(frame.classList.contains('md:aspect-[4/3]')).toBe(true);
  }
);
