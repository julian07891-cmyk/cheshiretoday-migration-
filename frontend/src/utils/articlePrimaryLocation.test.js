import { getPrimaryLocationLabel, primaryLocationConfirmationBasis, primaryLocationEditorState,
  geographyReviewBasis, geographyReviewBudgetError, geographyReviewDigest, getGeographySuggestion } from './articlePrimaryLocation';
const confirmed = label => ({ kind: 'place', label, confirmation: 'manual', status: 'confirmed' });

test.each(['Astbury', 'Alsager', 'Nantwich', 'Handforth', 'Small village'])('verified precise geography %s wins over catchment', label => {
  expect(getPrimaryLocationLabel({ primary_location: confirmed(label), town: 'Cheshire', location: 'macclesfield', priority_location: 'crewe' })).toBe(label);
});
test.each(['countywide', 'national', 'multiple'])('%s scope remains explicitly verified', kind => {
  expect(getPrimaryLocationLabel({ primary_location: { ...confirmed('Cheshire-wide'), kind } })).toBe('Cheshire-wide');
});
test.each([undefined, null, {}, 'Astbury', { ...confirmed('Astbury'), status: 'needs_review' },
  { ...confirmed('Astbury'), confirmation: 'ai' }, { ...confirmed('Astbury'), kind: 'catchment' },
  confirmed(''), confirmed(' Astbury'), confirmed('<b>Astbury</b>'), confirmed('A\nB'), confirmed('A\u200bB'), confirmed('x'.repeat(81))])('unknown or unverified value %p has no fallback', primary_location => {
  expect(getPrimaryLocationLabel({ primary_location, location: 'chester', town: 'Cheshire' })).toBe('');
});
test('confirmation is invalidated by final text, source or location change but not category/image', () => {
  const form = { title: 'Title', summary: ' Intro ', content: 'Complete body', source_url: 'https://example.test' };
  const basis = primaryLocationConfirmationBasis(form, 'place', 'Astbury');
  for (const field of ['title', 'summary', 'content', 'source_url']) {
    expect(primaryLocationConfirmationBasis({ ...form, [field]: 'Changed' }, 'place', 'Astbury')).not.toBe(basis);
  }
  expect(primaryLocationConfirmationBasis({ ...form, category: 'Finance', image: 'new.jpg' }, 'place', 'Astbury')).toBe(basis);
  expect(primaryLocationConfirmationBasis(form, 'place', 'Alsager')).not.toBe(basis);
});
test('editor loads without manufacturing change intent', () => {
  expect(primaryLocationEditorState({ primary_location: confirmed('Astbury') })).toEqual({ kind: 'place', label: 'Astbury', action: 'preserve', basis: '' });
  expect(primaryLocationEditorState(null).action).toBe('preserve');
});
test('plain-text limits count Unicode code points consistently with server', () => {
  expect(getPrimaryLocationLabel({primary_location: confirmed('𐐀'.repeat(80))})).toBe('𐐀'.repeat(80));
});

test('review budget rejects complete over-budget text without silent prefix assessment', () => {
  const form = { title: 'Astbury report', summary: 'Full introduction', content: 'x'.repeat(9000) };
  expect(geographyReviewBudgetError(form)).toBe('');
  expect(geographyReviewBudgetError({ ...form, content: `${form.content}Astbury` })).toContain('No AI request was made');
  expect(geographyReviewBasis(form)).not.toBe(geographyReviewBasis({ ...form, source_url: 'https://example.test' }));
});
test.each(['Astbury', 'Alsager', 'Nantwich', 'Cheshire-wide'])('AI %s is never public manual confirmation', label => {
  const assessment = { outcome: 'suggested', suggestion: { kind: 'place', label },
    metadata: { producer: 'ai', content_digest: 'a'.repeat(64), coverage: { article: 'complete_available_text', input_truncated: false, output_truncated: false } } };
  expect(getGeographySuggestion(assessment, 'a'.repeat(64))).toEqual({ kind: 'place', label });
  expect(getGeographySuggestion(assessment, 'b'.repeat(64))).toBeNull();
  expect(getGeographySuggestion(assessment)).toBeNull();
  expect(getPrimaryLocationLabel({ primary_location: assessment })).toBe('');
  for (const status of ['partial', 'changed_after_assessment']) {
    expect(getGeographySuggestion({ ...assessment, metadata: { producer: 'ai', content_digest: 'a'.repeat(64), coverage: { article: status } } }, 'a'.repeat(64))).toBeNull();
  }
});

test('browser digest uses the exact server JSON contract including Unicode and whitespace', async () => {
  const oldCrypto = Object.getOwnPropertyDescriptor(globalThis, 'crypto'), oldEncoder = global.TextEncoder;
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: require('crypto').webcrypto });
  global.TextEncoder = require('util').TextEncoder;
  const form = { title: 'Astbury — report', summary: ' Intro ', content: 'Complete\nbody', source_url: 'https://example.test' };
  const expected = require('crypto').createHash('sha256').update(JSON.stringify({ content: form.content, source_url: form.source_url, summary: form.summary, title: form.title })).digest('hex');
  expect(await geographyReviewDigest(geographyReviewBasis(form))).toBe(expected);
  if (oldCrypto) Object.defineProperty(globalThis, 'crypto', oldCrypto); else delete globalThis.crypto;
  global.TextEncoder = oldEncoder;
});
