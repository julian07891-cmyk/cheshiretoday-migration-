import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import ArticleCardImage from './ArticleCardImage';

test('recognises a cached legacy image before paint and retains native attributes', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  const spies = [
    jest.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true),
    jest.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(640),
    jest.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(800),
  ];
  try {
    act(() => root.render(<ArticleCardImage src="/cached.jpg" alt="Local photograph" loading="lazy" decoding="async" width="640" height="400" className="h-full w-full" coverClassName="group-hover:scale-105" />));
    const img = host.querySelector('img');
    expect(host.children).toHaveLength(1);
    expect(img.classList.contains('object-contain')).toBe(true);
    expect(img.className).not.toContain('group-hover:scale');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.getAttribute('width')).toBe('640');
    expect(img.getAttribute('height')).toBe('800');
    expect(img.parentElement.style.aspectRatio).toBe('640 / 800');
    expect(img.style.width).toBe('100%');
    expect(img.style.height).toBe('auto');
    expect(img.alt).toBe('Local photograph');
  } finally { act(() => root.unmount()); spies.forEach(spy => spy.mockRestore()); }
});

test('retains the caller empty-frame contract without adding a missing Top Stories image', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    act(() => root.render(<ArticleCardImage frameClassName="aspect-[4/3] w-28" renderImage={false} />));
    expect(host.querySelector('img')).toBeNull();
    expect(host.firstChild.className).toBe('aspect-[4/3] w-28');
    act(() => root.render(<ArticleCardImage frameClassName="relative" className="w-full h-24" />));
    expect(host.querySelector('img').className).toContain('h-24');
  } finally { act(() => root.unmount()); }
});
