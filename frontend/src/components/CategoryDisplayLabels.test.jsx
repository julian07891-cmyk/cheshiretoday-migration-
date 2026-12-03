import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CompactArticleCard from './CompactArticleCard';
import HeroStoryCard from './homepage/HeroStoryCard';
import TopStoriesGrid from './homepage/TopStoriesGrid';
import TextHeadlineStrip from './homepage/TextHeadlineStrip';

let root, container;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div'); document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); delete global.IS_REACT_ACT_ENVIRONMENT; });

test.each([['Local News', 'Local'], ['UK News', 'UK'], ['Tech', 'AI & Tech'],
  ['Property & Tax', 'Finance'], ['Sports', 'Sports'], ['Unexpected category', 'Unexpected category']])
('shared card surfaces display %s as %s without changing links or callback identity', async (category, label) => {
  const article = Object.freeze({ id: 'inert-label', title: 'Inert editorial headline', category,
    content: 'A short factual fixture.', url: '/article/inert-label/factual-headline',
    publishedDate: '2026-12-03T06:00:00Z', image: '' });
  const click = jest.fn();
  await act(async () => root.render(<MemoryRouter>
    <section data-testid="compact"><CompactArticleCard article={article} variant="editorial" onClick={click} /></section>
    <section data-testid="hero"><HeroStoryCard category={category} headline={article.title} url={article.url} /></section>
    <section data-testid="top"><TopStoriesGrid stories={[article]} /></section>
    <section data-testid="strip"><TextHeadlineStrip articles={[article]} /></section>
  </MemoryRouter>));
  for (const name of ['compact', 'hero', 'top', 'strip']) {
    const node = container.querySelector(`[data-testid="${name}"]`);
    expect([...node.querySelectorAll('*')].some(element =>
      element.childElementCount === 0 && element.textContent === label)).toBe(true);
  }
  expect([...container.querySelectorAll('a')].map(n => n.getAttribute('href'))).toEqual(Array(3).fill(article.url));
  await act(async () => container.querySelector('[data-testid="article-card-inert-label"]').click());
  expect(click).toHaveBeenCalledWith(article);
  expect(article.category).toBe(category);
});

test('explicit pillar branding overrides and absent-label fallbacks are preserved', async () => {
  const article = { id: 'pillar', title: 'Pillar headline', url: '/article/pillar/headline',
    category: 'Tech', displayCategory: 'Business & Finance', image: '' };
  await act(async () => root.render(<MemoryRouter>
    <CompactArticleCard article={article} variant="editorial" onClick={() => {}} />
    <TopStoriesGrid stories={[article]} />
    <TextHeadlineStrip articles={[{ ...article, id: 'missing', category: null }]} />
  </MemoryRouter>));
  expect(container.textContent.match(/Business & Finance/g)).toHaveLength(2);
  expect(container.textContent).toContain('Story');
  expect(article.category).toBe('Tech');
});
