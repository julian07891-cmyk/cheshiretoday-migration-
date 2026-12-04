import { getPrimaryLocationLabel, primaryLocationConfirmationBasis, primaryLocationEditorState } from './articlePrimaryLocation';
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
