import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboard from './AdminDashboard';

jest.mock('@/lib/utils', () => ({ cn: (...values) => values.filter(Boolean).join(' ') }), { virtual: true });
jest.mock('@/components/ui/button', () => ({ buttonVariants: () => '' }), { virtual: true });
jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => () => null);

const response = body => ({ ok: true, json: async () => body, text: async () => JSON.stringify(body) });
const flush = async () => act(async () => { await Promise.resolve(); await new Promise(resolve => setTimeout(resolve, 0)); });
const fixture = { id: 'geography-fixture', title: 'Little Daydreamers in Astbury', summary: 'The site is in Astbury.',
  content: 'Complete inert article. The publisher is in Alsager, but the development is in Astbury.',
  category: 'Local News', source: 'Inert source', source_url: 'https://example.test/source', image: '', tags: [],
  location: 'alsager', priority_location: 'alsager', admin_edit_revision: 'a'.repeat(64), publishedDate: '2026-12-04T09:00:00Z' };
const assessment = (label, basis = fixture) => ({ outcome: 'suggested', suggestion: { kind: 'place', label },
  support: [{ basis: 'article', quote: `The site is in ${label}.`, source_url: '' }], incidental_locations: ['Alsager'], limitations: [],
  metadata: { producer: 'ai', content_digest: require('crypto').createHash('sha256').update(JSON.stringify({ content: basis.content || '', source_url: basis.source_url || '', summary: basis.summary || '', title: basis.title || '' })).digest('hex'), coverage: { article: 'complete_available_text', source: 'url_reference_only', input_truncated: false, output_truncated: false } } });

describe('explicit full-editor geographical review', () => {
  let root, host, originals, currentArticle, preview, pending, draftReview;
  const editor = () => document.querySelector('[data-testid="admin-article-editor-dialog"]');
  const button = text => Array.from(document.querySelectorAll('button')).find(item => item.textContent.trim() === text);
  const click = async element => { expect(element).toBeTruthy(); await act(async () => element.click()); await flush(); };
  const input = async (selector, value) => {
    await act(async () => {
      const element = editor().querySelector(selector);
      const proto = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flush();
  };
  const previewCalls = () => fetch.mock.calls.filter(([url]) => String(url).endsWith('/ai-review-preview'));
  const review = () => click(button('Check with ChatGPT — current editor'));
  const open = async () => {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />)); await flush();
    await click(host.querySelector('[data-testid="tab-articles"]'));
    await click(host.querySelector('[data-testid="edit-article-geography-fixture"]'));
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    originals = { fetch: global.fetch, crypto: Object.getOwnPropertyDescriptor(globalThis, 'crypto'), encoder: global.TextEncoder, abort: AbortSignal.timeout, resize: global.ResizeObserver, scroll: HTMLElement.prototype.scrollIntoView, log: console.log };
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value: require('crypto').webcrypto });
    global.TextEncoder = require('util').TextEncoder;
    AbortSignal.timeout = jest.fn(() => undefined);
    global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    HTMLElement.prototype.scrollIntoView = jest.fn(); console.log = jest.fn();
    localStorage.setItem('cheshire_admin_token', 'inert-only');
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
    currentArticle = { ...fixture }; pending = []; preview = async options => response({ success: true, review: { geography_assessment: assessment('Astbury', JSON.parse(options.body)) } });
    draftReview = async () => response({ success: true, draft: {} });
    global.fetch = jest.fn(async (url, options = {}) => {
      const path = String(url);
      if (path.endsWith('/ai-review-preview')) return preview(options);
      if (path.endsWith('/openai-rewrite-draft')) return draftReview(options);
      if (options.method === 'PUT') return response({ success: true });
      if (options.method && options.method !== 'GET') throw new Error('Unexpected mutation');
      if (path.includes('/api/admin/verify')) return response({ success: true });
      if (path.includes('/api/admin/articles/manual-review')) return response({ articles: [{ ...currentArticle, manual_review_reason: 'Inert fixture' }], total: 1 });
      if (path.includes('/api/admin/articles/archived')) return response({ articles: [], total: 0 });
      if (path.includes('/api/admin/stats')) return response({ articles: { by_category: {} } });
      if (path.includes('/api/admin/subscribers')) return response({ subscribers: [] });
      if (/\/api\/admin\/articles(?:\?|$)/.test(path)) return response({ articles: [currentArticle], total: 1 });
      if (path.includes('/api/admin/jobs')) return response({ jobs: [] });
      if (path.includes('/api/jobs/meta/options')) return response({ locations: [], categories: [], job_types: [] });
      if (path.includes('/api/admin/affiliates')) return response({ products: [], categories: [] });
      return response({});
    });
  });
  afterEach(() => {
    act(() => root.unmount()); host.remove(); localStorage.clear();
    global.fetch = originals.fetch; global.ResizeObserver = originals.resize;
    if (originals.crypto) Object.defineProperty(globalThis, 'crypto', originals.crypto); else delete globalThis.crypto;
    global.TextEncoder = originals.encoder;
    AbortSignal.timeout = originals.abort;
    HTMLElement.prototype.scrollIntoView = originals.scroll; console.log = originals.log;
  });

  test('no implicit requests; explicit review uses final editor text without rewriting or confirming', async () => {
    await open();
    await input('[data-testid="article-content-input"]', 'Complete manually rewritten content. The site is in Astbury.');
    expect(previewCalls()).toHaveLength(0);
    await review();
    expect(previewCalls()).toHaveLength(1);
    const payload = JSON.parse(previewCalls()[0][1].body);
    expect(payload.content).toBe('Complete manually rewritten content. The site is in Astbury.');
    expect(editor().textContent).toContain('explicit AI review incurs a cost');
    await click(button('Use suggestion — still unconfirmed'));
    expect(editor().querySelector('#primary-location-label').value).toBe('Astbury');
    expect(editor().querySelector('#primary-location-confirm').checked).toBe(false);
    expect(editor().querySelector('[data-testid="article-content-input"]').value).toBe(payload.content);
    await act(async () => editor().querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))); await flush();
    expect(fetch.mock.calls.some(([, options]) => options?.method === 'PUT')).toBe(false);
    await click(button('Keep stored location'));
    await act(async () => editor().querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))); await flush();
    const save = fetch.mock.calls.find(([, options]) => options?.method === 'PUT');
    const saved = JSON.parse(save[1].body);
    expect(saved.expected_revision).toBe('a'.repeat(64));
    expect(saved).not.toHaveProperty('primary_location');
    expect(saved).not.toHaveProperty('geography_assessment');
    expect(saved).not.toHaveProperty('location');
    expect(previewCalls()).toHaveLength(1);
  });

  test('over-budget complete body is rejected before requesting AI', async () => {
    await open(); await input('[data-testid="article-content-input"]', 'x'.repeat(9001)); await review();
    expect(previewCalls()).toHaveLength(0); expect(editor().textContent).toContain('No AI request was made');
    const message = Array.from(editor().querySelectorAll('p')).find(item => item.textContent.includes('No AI request was made'));
    expect(message.className).toContain('dark:text-red-300');
  });

  test('unsaved Add Article can request review without an article identity', async () => {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />)); await flush();
    await click(host.querySelector('[data-testid="add-article-button"]'));
    await input('[data-testid="article-title-input"]', 'A verified development in Astbury');
    await input('[data-testid="article-content-input"]', 'The complete development report concerns Astbury.');
    await review();
    expect(previewCalls()).toHaveLength(1);
    expect(JSON.parse(previewCalls()[0][1].body)).not.toHaveProperty('id');
    expect(editor().querySelector('[data-testid="article-content-input"]').value).toBe('The complete development report concerns Astbury.');
  });

  test.each(['edit', 'clear', 'confirm', 'reopen'])('late result cannot override %s or a new editor session', async action => {
    preview = () => new Promise(resolve => pending.push(resolve));
    await open(); await review();
    if (action === 'edit') await input('[data-testid="article-content-input"]', 'New final content in Nantwich.');
    if (action === 'clear') await click(button('Clear verified location'));
    if (action === 'confirm') {
      await input('#primary-location-label', 'Nantwich'); await click(editor().querySelector('#primary-location-confirm'));
    }
    if (action === 'reopen') {
      await act(async () => editor().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      await flush();
      await click(host.querySelector('[data-testid="edit-article-geography-fixture"]'));
    }
    await act(async () => pending[0](response({ success: true, review: { geography_assessment: assessment('Astbury') } }))); await flush();
    expect(button('Use suggestion — still unconfirmed')).toBeUndefined();
    if (action === 'clear') expect(editor().querySelector('#primary-location-label').value).toBe('');
    if (action === 'confirm') expect(editor().querySelector('#primary-location-confirm').checked).toBe(true);
  });

  test('out-of-order results and stale errors do not replace the newest assessment', async () => {
    preview = () => new Promise(resolve => pending.push(resolve));
    await open(); await review();
    await input('[data-testid="article-content-input"]', 'New complete Nantwich article.'); await review();
    await act(async () => pending[1](response({ success: true, review: { geography_assessment: assessment('Nantwich', { ...fixture, content: 'New complete Nantwich article.' }) } }))); await flush();
    await act(async () => pending[0]({ ok: false, json: async () => ({ detail: 'Old failure' }) })); await flush();
    expect(editor().textContent).toContain('Suggested: Nantwich.'); expect(editor().textContent).not.toContain('Old failure');
  });

  test('existing manual confirmation survives review; deliberate clearing is preserved in save', async () => {
    currentArticle.primary_location = { kind: 'place', label: 'Nantwich', confirmation: 'manual', status: 'confirmed' };
    await open(); await review();
    expect(editor().querySelector('#primary-location-label').value).toBe('Nantwich');
    await click(button('Clear verified location'));
    await act(async () => editor().querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))); await flush();
    const saved = JSON.parse(fetch.mock.calls.find(([, options]) => options?.method === 'PUT')[1].body);
    expect(saved.primary_location).toBeNull();
    expect(previewCalls()).toHaveLength(1);
  });

  test('a loaded stale assessment cannot be re-bound to newer article content', async () => {
    currentArticle.geography_assessment = assessment('Astbury', { ...fixture, content: 'Old content' });
    await open(); await flush();
    expect(button('Use suggestion — still unconfirmed')).toBeUndefined();
    expect(editor().textContent).toContain('does not match this final content');
  });

  test.each(['success', 'failure'])('stale draft %s cannot reopen or overwrite a newer editor', async outcome => {
    let resolveDraft, rejectDraft;
    draftReview = () => new Promise((resolve, reject) => { resolveDraft = resolve; rejectDraft = reject; });
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />)); await flush();
    await click(host.querySelector('[data-testid="tab-archive"]'));
    await click(host.querySelector('[data-testid="openai-draft-manual-review-geography-fixture"]'));
    await click(host.querySelector('[data-testid="tab-articles"]'));
    await click(host.querySelector('[data-testid="edit-article-geography-fixture"]'));
    await input('[data-testid="article-content-input"]', 'New owner-entered Nantwich article.');
    await click(button('Clear verified location'));
    require('../hooks/use-toast').toast.mockClear();
    await act(async () => {
      if (outcome === 'success') resolveDraft(response({ success: true, draft: { title: 'Old draft', content: 'Old draft content' } }));
      else rejectDraft(new Error('Stale network failure'));
    }); await flush();
    expect(editor().querySelector('[data-testid="article-content-input"]').value).toBe('New owner-entered Nantwich article.');
    expect(editor().querySelector('#primary-location-label').value).toBe('');
    expect(require('../hooks/use-toast').toast).not.toHaveBeenCalled();
  });
});
