const kinds = new Set(['place', 'countywide', 'national', 'multiple']);

export function getPrimaryLocationLabel(article) {
  const value = article?.primary_location;
  if (!value || value.confirmation !== 'manual' || value.status !== 'confirmed' ||
      !kinds.has(value.kind) || typeof value.label !== 'string' ||
      !value.label || Array.from(value.label).length > 80 || value.label !== value.label.trim() ||
      /[<>\p{C}]/u.test(value.label)) return '';
  return value.label;
}

// Local UI intent, not evidence of semantic assessment or a persisted revision.
export function primaryLocationConfirmationBasis(form, kind, label) {
  return JSON.stringify([form.title, (form.summary || '').trim(), form.content,
    form.source_url || '', kind, label]);
}

export function primaryLocationEditorState(article) {
  const value = article?.primary_location;
  return { kind: kinds.has(value?.kind) ? value.kind : 'place',
    label: typeof value?.label === 'string' ? value.label : '', action: 'preserve', basis: '' };
}
