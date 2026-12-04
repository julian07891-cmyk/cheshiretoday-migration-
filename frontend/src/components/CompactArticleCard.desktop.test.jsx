import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CompactArticleCard from './CompactArticleCard';

const article = {
  id: 'delamere', title: 'Delamere Manor lunch raises £2,500 for Cheshire specialist education charity',
  category: 'Local News', location: 'Northwich', image: '/delamere.jpg',
  primary_location: { kind: 'place', label: 'Northwich', confirmation: 'manual', status: 'confirmed' },
  image_dimensions: { url: '/delamere.jpg', width: 640, height: 800 },
  publishedDate: '2026-11-25T16:23:00Z', content: 'Local reporting.', url: '/article/delamere/lunch',
};
let host, root;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  root = createRoot(host);
});
afterEach(() => act(() => root.unmount()));
const renderCard = (props = {}, item = article) => act(() => root.render(
  <MemoryRouter><CompactArticleCard article={item} variant="editorial" {...props} /></MemoryRouter>
));

test.each([false, true])('desktop opt-in adds only lg geometry and retains existing mobile presentation: mobileCompact=%s', mobileCompact => {
  renderCard({ mobileCompact });
  const baseline = Array.from(host.querySelectorAll('*')).map(node => node.getAttribute('class') || '');
  renderCard({ mobileCompact, desktopCompact: true });
  const candidate = Array.from(host.querySelectorAll('*')).map(node => node.getAttribute('class') || '');
  expect(candidate.map(value => value.split(/\s+/).filter(name => name && !name.startsWith('lg:')).join(' ')))
    .toEqual(baseline.map(value => value.split(/\s+/).filter(Boolean).join(' ')));
  const card = host.firstElementChild;
  expect(card.className).toContain('lg:flex');
  expect(card.className).toContain('lg:items-start');
  expect(host.querySelector('img').parentElement.className).toContain('lg:w-28');
  expect(card.className).toContain('lg:px-2.5');
  expect(card.className).toContain('lg:py-3');
  expect(card.className).toContain('lg:gap-2');
  expect(host.querySelector('h3').parentElement.className).toContain('lg:mt-0');
  expect(host.querySelector('img').parentElement.className).not.toMatch(/max-h-/);
  expect(host.querySelector('h3').textContent).toBe(article.title);
  expect(host.textContent).toContain('Northwich');
  expect(host.textContent).toContain('25 Nov');
  expect(host.textContent).toContain('1 min read');
});

test('portrait remains complete and unzoomed; URL replacement and errors retain existing safety', () => {
  renderCard({ mobileCompact: true, desktopCompact: true });
  let img = host.querySelector('img');
  expect(img.parentElement.style.aspectRatio).toBe('640 / 800');
  expect(img.style.height).toBe('auto');
  expect(img.className).toContain('object-contain');
  expect(img.className).not.toMatch(/group-hover:scale/);
  expect(img.alt).toBe(article.title);
  expect(img.getAttribute('loading')).toBe('lazy');
  expect(host.querySelector('a').getAttribute('href')).toBe(article.url);
  renderCard({ mobileCompact: true, desktopCompact: true }, { ...article, image: '/landscape.jpg' });
  img = host.querySelector('img');
  expect(img.className).toContain('object-cover');
  expect(img.className).toContain('group-hover:scale');
  expect(img.className).toContain('lg:group-hover:scale-100');
  expect(img.className).toContain('lg:h-auto');
  expect(img.parentElement.className).toContain('lg:w-40');
  expect(img.parentElement.className).toContain('lg:max-w-[42%]');
  expect(img.parentElement.className).toContain('lg:aspect-auto');
  expect(img.parentElement.style.aspectRatio).toBeFalsy();
  act(() => img.dispatchEvent(new Event('error')));
  expect(host.querySelector('img').src).toContain('images.unsplash.com');
});

test('legacy portrait uses native dimensions; missing images keep the full text and click handler', () => {
  const onClick = jest.fn();
  renderCard({ desktopCompact: true, onClick }, { ...article, image_dimensions: undefined });
  const img = host.querySelector('img');
  Object.defineProperties(img, { naturalWidth: { value: 600 }, naturalHeight: { value: 900 } });
  act(() => img.dispatchEvent(new Event('load')));
  expect(img.parentElement.style.aspectRatio).toBe('600 / 900');
  expect(img.parentElement.className).not.toContain('lg:w-40');
  expect(img.className).toContain('object-contain');
  renderCard({ desktopCompact: true, onClick }, { ...article, image: '' });
  expect(host.querySelector('img')).toBeNull();
  expect(host.querySelector('h3').textContent).toBe(article.title);
  act(() => host.firstElementChild.click());
  expect(onClick).toHaveBeenCalledTimes(1);
});

test.each([[1200, 675], [800, 800]])('desktop non-portrait uses a larger width and native height for %ix%i', (width, height) => {
  renderCard({ desktopCompact: true }, { ...article, image_dimensions: undefined });
  const img = host.querySelector('img');
  Object.defineProperties(img, { naturalWidth: { value: width }, naturalHeight: { value: height } });
  act(() => img.dispatchEvent(new Event('load')));
  expect(img.parentElement.className).toContain('lg:w-40');
  expect(img.parentElement.className).toContain('lg:max-w-[42%]');
  expect(img.parentElement.className).toContain('lg:aspect-auto');
  expect(img.className).toContain('lg:h-auto');
  expect(img.parentElement.style.height).toBeFalsy();
  expect(img.parentElement.className).not.toMatch(/max-h-|lg:h-\d/);
});

test('only paired desktop portraits opt into 84px width, preserving complete images and full-row sizing', () => {
  renderCard({ desktopCompact: true, desktopPaired: true });
  let img = host.querySelector('img');
  expect(img.parentElement.className).toContain('lg:w-28');
  expect(img.parentElement.className).toContain('xl:w-[84px]');
  expect(img.parentElement.style.aspectRatio).toBe('640 / 800');
  expect(img.style.height).toBe('auto');
  expect(img.className).toContain('object-contain');
  renderCard({ desktopCompact: true, desktopPaired: false });
  expect(host.querySelector('img').parentElement.className).not.toContain('xl:w-[84px]');
  renderCard({ desktopCompact: true, desktopPaired: true }, {
    ...article, image_dimensions: { url: article.image, width: 1200, height: 675 },
  });
  img = host.querySelector('img');
  expect(img.parentElement.className).toContain('lg:w-40');
  expect(img.parentElement.className).not.toContain('xl:w-[84px]');
});

test('balances the footer beside a natural-height photo without adaptive row promotion or measured sizing', () => {
  renderCard({ mobileCompact: true, desktopCompact: true, desktopPaired: true });
  const text = host.querySelector('h3').parentElement;
  expect(text.className).toContain('lg:self-stretch');
  expect(text.className).toContain('lg:flex-col');
  expect(text.lastElementChild.className).toContain('lg:mt-auto');
  expect(text.lastElementChild.className).toContain('lg:pt-2');
  expect(text.style.height).toBeFalsy();
  expect(host.firstElementChild.hasAttribute('data-desktop-wide')).toBe(false);
  expect(host.firstElementChild.hasAttribute('data-desktop-stacked')).toBe(false);
  expect(host.firstElementChild.style.getPropertyValue('--desktop-card-image-width')).toBe('');
});
