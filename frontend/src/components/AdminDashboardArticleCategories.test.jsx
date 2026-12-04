import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import AdminDashboard from './AdminDashboard';

jest.mock('@/lib/utils', () => ({ cn: (...values) => values.filter(Boolean).join(' ') }), { virtual: true });
jest.mock('@/components/ui/button', () => ({ buttonVariants: () => '' }), { virtual: true });
jest.mock('../hooks/use-toast', () => ({ toast: jest.fn() }));
jest.mock('./admin/SocialPublishingDialog', () => () => null);

const response = (body, status = 200) => ({
  ok: status >= 200 && status < 300, status,
  json: async () => body, text: async () => JSON.stringify(body),
});
const article = (id, category) => ({
  id, mongo_id: id, title: `Inert ${id} article`, content: 'Inert article content.',
  summary: 'Inert summary.', category, author: 'Cheshire Today',
  source: 'Offline fixture', source_url: '', image: '', tags: [], scope: 'cheshire',
  featured: false, publishedDate: '2026-12-01T06:00:00Z',
});
const flush = async () => act(async () => {
  await Promise.resolve();
  await new Promise(resolve => setTimeout(resolve, 0));
});
const setInput = (element, value) => {
  expect(element).not.toBeNull();
  const prototype = element instanceof HTMLTextAreaElement
    ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
};

describe('Admin article category selection and exact-value preservation', () => {
  let root, container, originals, publicArticle, reviewArticle, archivedArticle, draftCategory;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    originals = {
      fetch: global.fetch, abort: AbortSignal.timeout, resize: global.ResizeObserver,
      scroll: HTMLElement.prototype.scrollIntoView, log: console.log,
    };
    AbortSignal.timeout = jest.fn(() => undefined);
    global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    HTMLElement.prototype.scrollIntoView = jest.fn();
    console.log = jest.fn();
    localStorage.setItem('cheshire_admin_token', 'offline-test-token');
    publicArticle = article('public-fixture', 'Finance');
    reviewArticle = { ...article('review-fixture', 'Finance'), manual_review_reason: 'Offline review' };
    archivedArticle = { ...article('archive-fixture', 'Money'), archive_reason: 'needs_manual_review' };
    draftCategory = 'AI & Tech';
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    global.fetch = jest.fn(async (url, options = {}) => {
      const path = String(url);
      if (options.method === 'POST' && path.endsWith('/openai-rewrite-draft')) {
        return response({ success: true, draft: {
          title: 'Inert OpenAI draft', content: 'Inert draft content.', category: draftCategory,
        } });
      }
      if (options.method === 'POST' && /\/api\/admin\/articles$/.test(path)) {
        return response({ success: true, article: { id: 'created-fixture' } });
      }
      if (options.method === 'PUT' && path.includes('/api/admin/articles/')) {
        const payload = JSON.parse(options.body);
        return typeof payload.category === 'string'
          ? response({ success: true, restored_from_manual_review: false })
          : response({ success: false, detail: 'Category must remain a string under the existing backend contract.' }, 422);
      }
      if (options.method && options.method !== 'GET') throw new Error(`Unexpected inert mutation: ${options.method}`);
      if (path.includes('/api/admin/verify')) return response({ success: true });
      if (path.includes('/api/admin/articles/manual-review')) return response({ articles: [reviewArticle], total: 1 });
      if (path.includes('/api/admin/articles/archived')) return response({ articles: [archivedArticle], total: 1 });
      if (path.includes('/api/admin/stats')) return response({ articles: { by_category: {} } });
      if (path.includes('/api/admin/subscribers')) return response({ subscribers: [] });
      if (/\/api\/admin\/articles(?:\?|$)/.test(path)) return response({ articles: [publicArticle], total: 1 });
      if (path.includes('/api/admin/jobs')) return response({ jobs: [] });
      if (path.includes('/api/jobs/meta/options')) return response({ locations: [], categories: [], job_types: [] });
      if (path.includes('/api/admin/affiliates')) return response({ products: [], categories: [] });
      return response({});
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    localStorage.clear();
    global.fetch = originals.fetch;
    AbortSignal.timeout = originals.abort;
    global.ResizeObserver = originals.resize;
    HTMLElement.prototype.scrollIntoView = originals.scroll;
    console.log = originals.log;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    jest.restoreAllMocks();
  });

  const click = async element => {
    expect(element).not.toBeNull();
    await act(async () => element.click());
    await flush();
  };
  const key = async (element, value) => {
    expect(element).not.toBeNull();
    await act(async () => {
      element.focus();
      element.dispatchEvent(new KeyboardEvent('keydown', {
        key: value, bubbles: true, cancelable: true,
      }));
    });
    await flush();
  };
  const render = async () => {
    await act(async () => root.render(<AdminDashboard onBack={jest.fn()} />));
    await flush();
  };
  const editor = () => document.querySelector('[data-testid="admin-article-editor-dialog"]');
  const trigger = () => editor().querySelector('[data-testid="article-category-select"]');
  const valueText = () => editor().querySelector('[data-testid="article-category-value"]');
  const mutations = () => global.fetch.mock.calls.filter(([, options]) => options?.method && options.method !== 'GET');
  const saves = () => mutations().filter(([url]) => !String(url).endsWith('/openai-rewrite-draft'));
  const openPublicEditor = async () => {
    await render();
    await click(container.querySelector('[data-testid="tab-articles"]'));
    await click(container.querySelector('[data-testid="edit-article-public-fixture"]'));
  };
  const openCategory = async (control = trigger()) => {
    await key(control, 'ArrowDown');
    expect(document.querySelector('[role="listbox"]')).not.toBeNull();
    return Array.from(document.querySelectorAll('[role="option"]'));
  };
  const chooseCategory = async label => {
    const options = await openCategory();
    const option = options.find(item => item.textContent.trim() === label);
    expect(option).toBeDefined();
    await key(option, 'Enter');
    expect(document.querySelector('[role="listbox"]')).toBeNull();
  };
  const submit = async () => {
    await act(async () => editor().querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    await flush();
  };

  test('an existing Finance article is visible in the selector instead of blank', async () => {
    await openPublicEditor();
    expect(trigger().textContent).toBe('Finance');
  });

  test.each([['Local News', 'Local'], ['UK News', 'UK'], ['Tech', 'AI & Tech'],
    ['Property & Tax', 'Finance'], ['Sports', 'Sports'], ['Unexpected category', 'Unexpected category']])(
    'published label %s displays %s while editor and save preserve raw identity', async (stored, label) => {
      publicArticle.category = stored;
      await render(); await click(container.querySelector('[data-testid="tab-articles"]'));
      expect(container.querySelector('[data-testid="article-row-category-public-fixture"]').textContent).toBe(label);
      await click(container.querySelector('[data-testid="edit-article-public-fixture"]'));
      expect(valueText().textContent).toContain(JSON.stringify(stored));
      await act(async () => setInput(editor().querySelector('[data-testid="article-title-input"]'), 'Unrelated title correction'));
      await submit();
      expect(JSON.parse(saves()[0][1].body).category).toBe(stored);
      expect(publicArticle.category).toBe(stored);
    }
  );

  test.each([
    ['Local', 'Local News'], ['UK', 'UK News'], ['Business', 'Business'],
    ['Finance', 'Finance'], ['AI & Tech', 'Tech'],
  ])('creating with %s submits exactly %s', async (label, value) => {
    await render();
    await click(container.querySelector('[data-testid="add-article-button"]'));
    expect(trigger().textContent).toBe('Local');
    const count = global.fetch.mock.calls.length;
    await chooseCategory(label);
    expect(global.fetch).toHaveBeenCalledTimes(count);
    await act(async () => {
      setInput(editor().querySelector('[data-testid="article-title-input"]'), 'Inert new article');
      setInput(editor().querySelector('[data-testid="article-content-input"]'), 'Inert new content.');
    });
    await submit();
    expect(saves()).toHaveLength(1);
    expect(saves()[0][1].method).toBe('POST');
    expect(JSON.parse(saves()[0][1].body).category).toBe(value);
  });

  test('Finance remains available for a deliberate change from another category', async () => {
    publicArticle.category = 'Business';
    await openPublicEditor();
    await chooseCategory('Finance');
    await submit();
    expect(saves()).toHaveLength(1);
    expect(JSON.parse(saves()[0][1].body).category).toBe('Finance');
  });

  test.each(['Finance', 'Local', 'UK', 'Economy', 'Economic', 'Tax', 'Property', 'Property & Tax',
    'Money', 'AI', 'AI & Tech', 'Technology', 'Science', 'Family', 'Environment',
    ' finance ', '', 'Tax <legacy> & "special"', 'HistoricalCategory'.repeat(9)])(
    'an unrelated edit preserves the exact existing category %p', async category => {
      publicArticle.category = category;
      await openPublicEditor();
      expect(valueText()?.textContent).toContain(JSON.stringify(category));
      expect(trigger().textContent.trim().length).toBeGreaterThan(0);
      const options = await openCategory();
      if (category && !['Finance'].includes(category)) {
        expect(options.some(option => option.textContent.includes(JSON.stringify(category)))).toBe(true);
      }
      expect(document.querySelector('[role="listbox"] img')).toBeNull();
      await key(document.activeElement, 'Escape');
      await act(async () => setInput(editor().querySelector('[data-testid="article-title-input"]'), 'Unrelated title correction'));
      await submit();
      expect(saves()).toHaveLength(1);
      expect(saves()[0][1].method).toBe('PUT');
      expect(JSON.parse(saves()[0][1].body).category).toBe(category);
    }
  );

  test.each(['Sports', 'Health', 'Education'])('%s remains explicitly legacy and is preserved', async category => {
    publicArticle.category = category;
    await openPublicEditor();
    expect(trigger().textContent).toBe(`${category} (legacy)`);
    const options = await openCategory();
    expect(options.map(option => option.textContent.trim()).slice(0, 5))
      .toEqual(['Local', 'UK', 'Business', 'Finance', 'AI & Tech']);
    expect(document.querySelector('[role="listbox"]').textContent).toContain('Legacy editorial categories');
    expect(options.map(option => option.textContent.trim()).slice(5))
      .toEqual(['Sports (legacy)', 'Health (legacy)', 'Education (legacy)']);
    await key(document.activeElement, 'Escape');
    await submit();
    expect(JSON.parse(saves()[0][1].body).category).toBe(category);
  });

  test.each([null, undefined])('missing/non-string category %p is not silently replaced', async category => {
    publicArticle.category = category;
    await openPublicEditor();
    expect(trigger().textContent).toContain('No stored category');
    await submit();
    const payload = JSON.parse(saves()[0][1].body);
    expect(payload.category).toBe(category);
    expect(editor()).not.toBeNull(); // Existing backend string validation, not a fabricated success.
  });

  test.each([['manual', 'Finance'], ['manual', 'Tax'], ['archive', 'Finance'], ['archive', 'Money']])(
    '%s editing uses the same selector and preserves %s with existing intent safeguards', async (origin, category) => {
      reviewArticle.category = category;
      archivedArticle.category = category;
      await render();
      await click(container.querySelector('[data-testid="tab-archive"]'));
      await click(origin === 'manual'
        ? container.querySelector('[data-testid="edit-manual-review-review-fixture"]')
        : container.querySelector('button[title="Edit manual review article"]'));
      expect(valueText()?.textContent).toContain(JSON.stringify(category));
      await submit();
      if (origin === 'manual') {
        expect(saves()).toHaveLength(0);
        const confirm = Array.from(document.querySelectorAll('[role="dialog"]'))
          .find(dialog => dialog.textContent.includes('Confirm Manual Review update'));
        expect(confirm).toBeDefined();
        expect(confirm.textContent).toContain('may restore it to the live site');
        await click(Array.from(confirm.querySelectorAll('button')).find(button => button.textContent === 'Confirm update'));
      }
      expect(saves()).toHaveLength(1);
      expect(saves()[0][0]).toContain(origin === 'manual' ? '/review-fixture' : '/archive-fixture');
      expect(JSON.parse(saves()[0][1].body).category).toBe(category);
    }
  );

  test('review and archive labels format aliases without changing their raw records', async () => {
    reviewArticle.category = 'Tech';
    archivedArticle.category = 'Property & Tax';
    await render();
    await click(container.querySelector('[data-testid="tab-archive"]'));
    expect(container.querySelector('[data-testid="manual-review-category-review-fixture"]').textContent).toBe('AI & Tech');
    expect(container.textContent).toContain('Finance');
    expect(container.textContent).not.toContain('Property & Tax');
    expect(reviewArticle.category).toBe('Tech');
    expect(archivedArticle.category).toBe('Property & Tax');
    expect(mutations()).toHaveLength(0);
  });

  test.each([['AI & Tech', 'Finance', 'AI & Tech'], ['', 'Finance', 'Finance'], ['', '', 'Local News']])(
    'OpenAI draft prefilling retains the existing priority %p / %p → %p', async (draft, stored, expected) => {
      draftCategory = draft;
      reviewArticle.category = stored;
      await render();
      await click(container.querySelector('[data-testid="tab-archive"]'));
      await click(container.querySelector('[data-testid="openai-draft-manual-review-review-fixture"]'));
      expect(valueText()?.textContent).toContain(JSON.stringify(expected));
      expect(trigger().textContent.trim().length).toBeGreaterThan(0);
      expect(mutations()).toHaveLength(1);
      expect(mutations()[0][0]).toContain('/review-fixture/openai-rewrite-draft');
      expect(saves()).toHaveLength(0); // Preparing a draft never saves or publishes it.
    }
  );

  test.each([undefined, null, {kind:'place',label:'Astbury',confirmation:'manual',status:'confirmed'}])('primary location %p is loaded without accidental confirmation or clearing', async primary_location => {
    if (primary_location !== undefined) publicArticle.primary_location = primary_location;
    publicArticle.admin_edit_revision = 'a'.repeat(64);
    await openPublicEditor();
    const input = editor().querySelector('#primary-location-label');
    expect(input.value).toBe(primary_location?.label || '');
    expect(editor().querySelector('#primary-location-confirm').checked).toBe(false);
    await submit();
    const payload = JSON.parse(saves()[0][1].body);
    expect(payload).not.toHaveProperty('primary_location');
    expect(payload).not.toHaveProperty('location');
    expect(payload.expected_revision).toBe('a'.repeat(64));
  });

  test.each(['Astbury', 'Alsager', 'Nantwich', 'Cheshire-wide'])('deliberate verification submits %s without routing changes', async label => {
    await openPublicEditor();
    await act(async () => setInput(editor().querySelector('#primary-location-label'), label));
    await submit(); expect(saves()).toHaveLength(0);
    await click(editor().querySelector('#primary-location-confirm'));
    await submit();
    expect(JSON.parse(saves()[0][1].body).primary_location).toEqual({kind:'place',label,confirm:true});
    expect(JSON.parse(saves()[0][1].body)).not.toHaveProperty('location');
  });

  test.each(['article-title-input', 'article-summary-input', 'article-content-input', 'article-source-url-input'])('editing %s after confirmation requires reconfirmation', async testid => {
    await openPublicEditor();
    await act(async () => setInput(editor().querySelector('#primary-location-label'), 'Astbury'));
    await click(editor().querySelector('#primary-location-confirm'));
    const input = editor().querySelector(`[data-testid="${testid}"]`) || editor().querySelector('#source_url');
    await act(async () => setInput(input, 'Changed final evidence'));
    expect(editor().querySelector('#primary-location-confirm').checked).toBe(false);
    await submit(); expect(saves()).toHaveLength(0);
    await click(editor().querySelector('#primary-location-confirm')); await submit();
    expect(saves()).toHaveLength(1);
  });

  test('explicit clearing is distinct from omitted primary location', async () => {
    publicArticle.primary_location = {kind:'place',label:'Astbury',confirmation:'manual',status:'confirmed'};
    await openPublicEditor();
    await click(Array.from(editor().querySelectorAll('button')).find(b => b.textContent === 'Clear verified location'));
    await submit();
    expect(JSON.parse(saves()[0][1].body)).toHaveProperty('primary_location', null);
  });

  test('restored Manual Review identity is removed even if its refresh fails', async () => {
    const originalFetch = global.fetch;
    let saved = false;
    jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn(async (url, options = {}) => {
      if (options.method === 'PUT') {
        saved = true;
        return response({success:true,restored_from_manual_review:true,article:{id:'stored-custom-uuid',mongo_id:'review-fixture'}});
      }
      if (saved && String(url).includes('/articles/manual-review')) throw new Error('Inert failed refresh');
      return originalFetch(url, options);
    });
    await render(); await click(container.querySelector('[data-testid="tab-archive"]'));
    await click(container.querySelector('[data-testid="edit-manual-review-review-fixture"]'));
    await submit();
    const confirmation = Array.from(document.querySelectorAll('[role="dialog"]')).find(d => d.textContent.includes('Confirm Manual Review update'));
    await click(Array.from(confirmation.querySelectorAll('button')).find(b => b.textContent === 'Confirm update'));
    expect(saved).toBe(true);
    expect(container.querySelector('[data-testid="manual-review-card-review-fixture"]')).toBeNull();
  });

  test('affiliate-product options remain the exact pre-correction list', async () => {
    await render();
    await click(container.querySelector('[data-testid="section-commercial"]'));
    await click(container.querySelector('[data-testid="tab-affiliates"]'));
    await click(container.querySelector('[data-testid="add-affiliate-button"]'));
    const options = await openCategory(document.querySelector('[data-testid="affiliate-category-select"]'));
    expect(options.map(option => option.textContent.trim()))
      .toEqual(['Default (All Articles)', 'Local News', 'UK News', 'Business', 'Tech', 'Sports', 'Health', 'Education']);
    expect(mutations()).toHaveLength(0);
  });
});
