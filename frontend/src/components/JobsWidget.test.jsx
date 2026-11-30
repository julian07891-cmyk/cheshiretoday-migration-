import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { SubscribeInlineBanner } from './JobsWidget';
import { NEWSLETTER_SIGNUP_CONSENT } from '../constants/newsletterSignup';

const mockSubscribe = jest.fn();
jest.mock('../services/api', () => ({
  newsletterService: { subscribe: (...args) => mockSubscribe(...args) },
}));
jest.mock('./NewsletterPreferences', () => () => null);
jest.mock('@/lib/utils', () => ({
  cn: (...values) => values.filter(Boolean).join(' '),
}), { virtual: true });

let container;
let root;

beforeAll(() => { global.IS_REACT_ACT_ENVIRONMENT = true; });
beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  mockSubscribe.mockReset();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe.each([
  ['article', false],
  ['homepage', true],
])('%s inline signup', (placement, compactMobile) => {
  const render = () => act(() => root.render(
    <SubscribeInlineBanner signupPlacement={placement} compactMobile={compactMobile} />,
  ));

  test('lets the email input shrink inside the existing horizontal form', () => {
    render();
    const input = container.querySelector('input');
    const form = container.querySelector('form');
    const button = container.querySelector('button');
    expect(input.classList.contains('min-w-0')).toBe(true);
    expect(input.classList.contains('flex-1')).toBe(true);
    expect(form.classList.contains('flex')).toBe(true);
    expect(form.classList.contains('lg:min-w-[420px]')).toBe(true);
    expect(input.type).toBe('email');
    expect(input.required).toBe(true);
    expect(input.getAttribute('aria-label')).toBe('Email address');
    expect(button.textContent).toBe('Subscribe');
    expect(button.classList.contains('px-4')).toBe(true);
    expect(button.classList.contains('py-2')).toBe(true);
    expect(container.textContent).toContain(NEWSLETTER_SIGNUP_CONSENT);
    expect(mockSubscribe).not.toHaveBeenCalled();
  });

  test('preserves placement, normalisation, loading and failure behaviour', async () => {
    let rejectRequest;
    mockSubscribe.mockReturnValue(new Promise((_resolve, reject) => { rejectRequest = reject; }));
    render();
    const input = container.querySelector('input');
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'Reader@Example.com');
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    act(() => container.querySelector('form').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    ));
    expect(mockSubscribe).toHaveBeenCalledWith('reader@example.com', placement);
    expect(mockSubscribe).toHaveBeenCalledTimes(1);
    expect(input.disabled).toBe(true);
    expect(container.querySelector('button').disabled).toBe(true);
    await act(async () => {
      rejectRequest(new Error('offline'));
      await Promise.resolve();
    });
    expect(container.querySelector('[role="alert"]').textContent).toBe('Please try again.');
    expect(input.disabled).toBe(false);
    expect(container.querySelector('button').textContent).toBe('Subscribe');
    expect(container.textContent).toContain(NEWSLETTER_SIGNUP_CONSENT);
  });
});
