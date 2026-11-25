import { getArticleImageDimensions } from './articleImageDimensions';

const image = 'https://example.test/photo.jpg';
const metadata = { url: image, width: 640, height: 800 };

test('returns an exact URL-bound positive integer measurement', () => {
  expect(getArticleImageDimensions({ image, image_dimensions: metadata })).toEqual(metadata);
});

test.each([
  undefined, null, {}, { ...metadata, url: image + '?different' },
  { ...metadata, width: 0 }, { ...metadata, height: -1 },
  { ...metadata, width: '640' }, { ...metadata, height: 1.5 },
  { ...metadata, width: true }, { ...metadata, height: Infinity },
  { ...metadata, width: Number.MAX_SAFE_INTEGER + 1 },
])('rejects missing, malformed or stale metadata: %p', image_dimensions => {
  expect(getArticleImageDimensions({ image, image_dimensions })).toBeNull();
});
