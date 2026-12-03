import { CATEGORY_HUBS, getCategoryDisplayLabel } from './publicHubs';

const cases = [
  ['Local News', 'Local'], ['Local', 'Local'], ['UK News', 'UK'], ['UK', 'UK'],
  ['Business', 'Business'], ['Economy', 'Business'], ['Economic', 'Business'],
  ['Finance', 'Finance'], ['Tax', 'Finance'], ['Property', 'Finance'],
  ['Property & Tax', 'Finance'], ['Money', 'Finance'], ['AI & Tech', 'AI & Tech'],
  ['AI', 'AI & Tech'], ['Tech', 'AI & Tech'], ['Technology', 'AI & Tech'],
];

test.each(cases)('%s displays as %s without changing its identity', (stored, expected) => {
  const article = Object.freeze({ id: 'unchanged-id', category: stored });
  expect(getCategoryDisplayLabel(article.category)).toBe(expected);
  expect(article.category).toBe(stored);
  expect(article.id).toBe('unchanged-id');
});

test.each(['Sports', 'Health', 'Education', 'World', 'Unexpected category',
  'Business & Finance', 'Home & Living', 'AI Pulse', ' Local News ', '<legacy> & "custom"'])
('historical or distinct editorial label %p remains recognisable', value => {
  expect(getCategoryDisplayLabel(value)).toBe(value);
});

test.each([null, undefined, '', {}, []])('missing or malformed %p retains caller-specific fallback', value => {
  expect(getCategoryDisplayLabel(value)).toBe('');
  expect(getCategoryDisplayLabel(value, 'Uncategorised')).toBe('Uncategorised');
  expect(getCategoryDisplayLabel(value, 'Article')).toBe('Article');
});

test('formatting does not rewrite shared hub identities, aliases or destinations', () => {
  const before = JSON.stringify(CATEGORY_HUBS);
  for (const [stored] of cases) getCategoryDisplayLabel(stored);
  expect(JSON.stringify(CATEGORY_HUBS)).toBe(before);
  expect(CATEGORY_HUBS.map(h => [h.slug, h.canonicalCategory])).toEqual([
    ['local-news', 'Local News'], ['uk-news', 'UK News'], ['business', 'Business'],
    ['finance', 'Finance'], ['ai-tech', 'AI & Tech'],
  ]);
});
