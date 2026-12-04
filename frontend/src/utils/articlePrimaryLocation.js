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

export function geographyReviewBasis(form) {
  return JSON.stringify(['title', 'summary', 'content', 'source_url'].map(key => form?.[key] || ''));
}

export function geographyReviewBudgetError(form) {
  const limits = { title: 500, summary: 1200, content: 9000, source_url: 4096, source: 200, category: 80 };
  for (const [key, limit] of Object.entries(limits)) {
    if (Array.from(form[key] || '').length > limit) return `The complete ${key.replace('_', ' ')} exceeds the existing review limit (${limit} characters). No AI request was made; review the location manually.`;
  }
  if (!form.title?.trim() || !form.content?.trim()) return 'Enter the complete title and article before requesting a review.';
  return '';
}

export async function geographyReviewDigest(basis) {
  if (!globalThis.crypto?.subtle) return '';
  const [title, summary, content, source_url] = JSON.parse(basis);
  const bytes = new TextEncoder().encode(JSON.stringify({ content, source_url, summary, title }));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function getGeographySuggestion(assessment, expectedDigest) {
  const suggestion = assessment?.suggestion;
  if (assessment?.outcome !== 'suggested' || assessment?.metadata?.producer !== 'ai' ||
      !/^[a-f0-9]{64}$/.test(expectedDigest || '') || assessment?.metadata?.content_digest !== expectedDigest ||
      assessment?.metadata?.coverage?.article !== 'complete_available_text' ||
      assessment?.metadata?.coverage?.input_truncated || assessment?.metadata?.coverage?.output_truncated ||
      !suggestion || Object.keys(suggestion).some(key => !['kind', 'label'].includes(key)) ||
      !kinds.has(suggestion.kind) || typeof suggestion.label !== 'string' ||
      !getPrimaryLocationLabel({ primary_location: { ...suggestion, confirmation: 'manual', status: 'confirmed' } })) return null;
  return { kind: suggestion.kind, label: suggestion.label };
}
