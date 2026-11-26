import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CompactArticleCard from './CompactArticleCard';
import RelatedArticles from './RelatedArticles';
import TopStoriesGrid from './homepage/TopStoriesGrid';
import LeadSection from './homepage/LeadSection';

const modes = ['mobile', 'editorial', 'default', 'horizontal', 'top', 'related-sidebar', 'related-grid', 'lead'];
const fixture = (overrides = {}) => ({
  id: 'portrait', title: 'Delamere Manor fundraising lunch', content: 'Local reporting.',
  category: 'Local News', publishedDate: '2026-11-25T10:00:00Z',
  image: '/portrait.jpg', url: '/article/portrait/fundraising-lunch',
  image_dimensions: { url: '/portrait.jpg', width: 640, height: 800 }, ...overrides,
});

let host, root, oldFetch, onNavigate;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  oldFetch = global.fetch;
  global.fetch = jest.fn();
  onNavigate = jest.fn();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); global.fetch = oldFetch; });

const renderMode = async (mode, article) => {
  global.fetch.mockResolvedValue({ ok: true, json: async () => [article] });
  const content = mode === 'top' ? <TopStoriesGrid stories={[article]} />
    : mode === 'lead' ? <LeadSection title="Local" items={[article]} onNavigate={onNavigate} />
    : mode.startsWith('related-') ? <RelatedArticles articleId={`source-${article.id}`} variant={mode.slice(8)} onArticleClick={onNavigate} />
    : <CompactArticleCard article={article} onClick={onNavigate} variant={['mobile', 'editorial'].includes(mode) ? 'editorial' : 'default'} mobileCompact={mode === 'mobile'} horizontal={mode === 'horizontal'} />;
  await act(async () => root.render(<MemoryRouter>{content}</MemoryRouter>));
  return host.querySelector('img');
};
const load = (img, width, height) => act(() => {
  Object.defineProperties(img, {
    naturalWidth: { configurable: true, value: width },
    naturalHeight: { configurable: true, value: height },
  });
  img.dispatchEvent(new Event('load', { bubbles: true }));
});

describe.each(modes)('%s portrait card presentation', mode => {
  test('reserves the full-width natural portrait ratio before loading without zoom', async () => {
    const img = await renderMode(mode, fixture());
    expect(img.classList.contains('object-contain')).toBe(true);
    expect(img.classList.contains('object-cover')).toBe(false);
    expect(img.className).not.toMatch(/group-hover:scale/);
    expect(img.alt).toBe(fixture().title);
    expect(img.getAttribute('src')).toBe('/portrait.jpg');
    expect(img.parentElement.style.aspectRatio).toBe('640 / 800');
    expect(img.parentElement.style.height).toBe('auto');
    expect(img.style.width).toBe('100%');
    expect(img.style.height).toBe('auto');
    expect(img.getAttribute('width')).toBe('640');
    expect(img.getAttribute('height')).toBe('800');
  });

  test('preserves landscape cover and the existing hover effect', async () => {
    const img = await renderMode(mode, fixture({ image_dimensions: { url: '/portrait.jpg', width: 1200, height: 675 } }));
    expect(img.classList.contains('object-cover')).toBe(true);
    expect(img.className).toMatch(/group-hover:scale/);
    expect(img.parentElement.style.aspectRatio).toBeFalsy();
    expect(img.parentElement.style.height).toBe('');
    expect(img.style.height).toBe('');
  });

  test('classifies a legacy portrait from the already-loaded image without a new request', async () => {
    const img = await renderMode(mode, fixture({ image_dimensions: undefined }));
    load(img, 640, 800);
    expect(img.classList.contains('object-contain')).toBe(true);
    expect(img.className).not.toMatch(/group-hover:scale/);
    expect(img.parentElement.style.aspectRatio).toBe('640 / 800');
    expect(global.fetch).toHaveBeenCalledTimes(mode.startsWith('related-') ? 1 : 0);
  });

  test.each([
    { url: '/old.jpg', width: 640, height: 800 },
    { url: '/portrait.jpg', width: '640', height: 800 },
  ])('does not trust stale or malformed metadata: %j', async image_dimensions => {
    const img = await renderMode(mode, fixture({ image_dimensions }));
    expect(img.classList.contains('object-contain')).toBe(false);
    load(img, 640, 800);
    expect(img.classList.contains('object-contain')).toBe(true);
  });

  test('does not reuse portrait orientation for a replacement URL', async () => {
    const oldImage = await renderMode(mode, fixture({ image_dimensions: undefined }));
    load(oldImage, 640, 800);
    expect(oldImage.classList.contains('object-contain')).toBe(true);
    const newImage = await renderMode(mode, fixture({ id: 'replacement', image: '/landscape.jpg' }));
    expect(newImage.getAttribute('src')).toBe('/landscape.jpg');
    expect(newImage.classList.contains('object-cover')).toBe(true);
    expect(newImage.parentElement.style.aspectRatio).toBeFalsy();
    load(newImage, 1200, 675);
    load(oldImage, 640, 800);
    expect(newImage.classList.contains('object-cover')).toBe(true);
    expect(newImage.parentElement.style.aspectRatio).toBeFalsy();
  });

  test('a new image recovers from an old failure and ignores its late error', async () => {
    const oldImage = await renderMode(mode, fixture());
    act(() => oldImage.dispatchEvent(new Event('error', { bubbles: true })));
    const newImage = await renderMode(mode, fixture({
      id: 'new-portrait', image: '/next.jpg',
      image_dimensions: { url: '/next.jpg', width: 600, height: 900 },
    }));
    expect(newImage.getAttribute('src')).toBe('/next.jpg');
    expect(newImage.classList.contains('object-contain')).toBe(true);
    act(() => oldImage.dispatchEvent(new Event('error', { bubbles: true })));
    expect(host.querySelector('img').getAttribute('src')).toBe('/next.jpg');
  });

  test('keeps the card frame and existing error handling on load failure', async () => {
    const img = await renderMode(mode, fixture());
    const frame = img.parentElement;
    act(() => img.dispatchEvent(new Event('error', { bubbles: true })));
    expect(host.querySelector('img').parentElement).toBe(frame);
    if (!mode.startsWith('related-') && mode !== 'top') {
      expect(host.querySelector('img').getAttribute('src')).toContain('images.unsplash.com');
      expect(host.querySelector('img').classList.contains('object-cover')).toBe(true);
    }
  });

  test('preserves card destinations and click handlers', async () => {
    const img = await renderMode(mode, fixture());
    const link = img.closest('a');
    if (link) expect(link.getAttribute('href')).toBe(fixture().url);
    else {
      const clickable = mode.startsWith('related-') ? img.parentElement.parentElement
        : img.closest('[data-testid]');
      act(() => clickable.dispatchEvent(new MouseEvent('click', { bubbles: true })));
      expect(onNavigate).toHaveBeenCalledTimes(1);
    }
    expect(host.textContent).toContain(fixture().title);
  });

  test('adapts to another portrait ratio and prefers the loaded image over stale dimensions', async () => {
    const img = await renderMode(mode, fixture({
      image_dimensions: { url: '/portrait.jpg', width: 600, height: 900 },
    }));
    expect(img.parentElement.style.aspectRatio).toBe('600 / 900');
    load(img, 640, 800);
    expect(img.parentElement.style.aspectRatio).toBe('640 / 800');
    expect(img.style.height).toBe('auto');
  });
});

test('does not apply original metadata to a transformed Unsplash display URL', async () => {
  const image = 'https://images.unsplash.com/photo-fixture?w=640&h=800';
  const img = await renderMode('mobile', fixture({ image,
    image_dimensions: { url: image, width: 640, height: 800 },
  }));
  expect(img.getAttribute('src')).not.toBe(image);
  expect(img.classList.contains('object-contain')).toBe(false);
  load(img, 640, 800);
  expect(img.classList.contains('object-contain')).toBe(true);
});
