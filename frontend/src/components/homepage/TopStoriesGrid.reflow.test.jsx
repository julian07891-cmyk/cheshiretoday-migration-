import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import TopStoriesGrid from './TopStoriesGrid';

test.each(['', '/fixture.jpg'])('Top Stories keeps its four ordered links with intrinsic mobile reflow: %s', image => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  const stories = Array.from({ length: 5 }, (_, i) => ({
    id: `fixed-${i}`, url: `/article/fixed-${i}/report`,
    title: `Story ${i}: ${'A long Cheshire business headline '.repeat(5)}`,
    category: 'Business', location: 'Chester', publishedDate: '2026-10-30T06:00:00Z', image,
    primary_location: { kind: 'place', label: 'Chester', confirmation: 'manual', status: 'confirmed' },
  }));
  try {
    act(() => root.render(<MemoryRouter><TopStoriesGrid stories={stories} /></MemoryRouter>));
    const links = Array.from(host.querySelectorAll('a'));
    expect(links.map(link => link.getAttribute('href'))).toEqual(stories.slice(0, 4).map(story => story.url));
    links.forEach((link, i) => {
      expect(link.classList.contains('flex-wrap')).toBe(true);
      expect(link.classList.contains('lg:grid')).toBe(true);
      expect(link.className).toContain('focus-visible:ring-2');
      expect(link.querySelector('h3').textContent).toBe(stories[i].title);
      expect(link.querySelector('h3').className).not.toContain('line-clamp');
      expect(link.querySelector('h3').parentElement.className).toContain('min-w-[min(100%,10em)]');
      const text = link.querySelector('h3').parentElement;
      expect(text.classList.contains('self-center')).toBe(false);
      expect(text.classList.contains('self-stretch')).toBe(true);
      expect(text.classList.contains('flex-col')).toBe(true);
      expect(text.className).toContain('lg:block');
      expect(text.className).toContain('lg:self-center');
      expect(text.firstElementChild.classList.contains('leading-tight')).toBe(true);
      expect(text.lastElementChild.classList.contains('mt-auto')).toBe(true);
      expect(text.lastElementChild.className).toContain('lg:mt-3');
      expect(link.textContent).toContain('Chester');
      expect(link.textContent).toContain('min read');
      expect(link.className).toContain('dark:focus-visible:ring-offset-gray-900');
      if (image) expect(link.querySelector('img').getAttribute('loading')).toBe('lazy');
    });
  } finally { act(() => root.unmount()); }
});

test('landscape natural minimum retains the existing mobile ratio floor and is disabled on desktop', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    act(() => root.render(<MemoryRouter><TopStoriesGrid stories={[{
      id: 'landscape', title: 'Local report', image: '/landscape.jpg',
      image_dimensions: { url: '/landscape.jpg', width: 600, height: 500 },
    }]} /></MemoryRouter>));
    const frame = host.querySelector('img').parentElement;
    expect(frame.className).toContain('aspect-[4/3]');
    expect(frame.classList.contains('min-h-min')).toBe(true);
    expect(frame.className).toContain('lg:min-h-0');
    expect(frame.className).toContain('self-stretch');
    expect(frame.querySelector('span[aria-hidden="true"]').style.aspectRatio).toBe('600 / 500');
    expect(frame.querySelector('span[aria-hidden="true"]').className).toBe('w-full block lg:hidden');
  } finally { act(() => root.unmount()); }
});
