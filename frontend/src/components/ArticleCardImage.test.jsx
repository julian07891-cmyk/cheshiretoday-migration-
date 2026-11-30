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

test.each([[1200, 675, true], [640, 800, false], [800, 800, false], [undefined, undefined, false]])(
  'landscape-only crop trial stays off portraits, squares and unknown images: %s x %s', (width, height, cropped) => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div');
    const root = createRoot(host);
    try {
      act(() => root.render(<ArticleCardImage src="/trial.jpg" alt="Local photograph"
        imageDimensions={width ? { url: '/trial.jpg', width, height } : undefined}
        landscapeFrameClassName="trial-landscape-frame" landscapeImageClassName="trial-landscape-image" />));
      const img = host.querySelector('img');
      expect(img.parentElement.className.includes('trial-landscape-frame')).toBe(cropped);
      expect(img.className.includes('trial-landscape-image')).toBe(cropped);
      if (height > width) {
        expect(img.className).toContain('object-contain');
        expect(img.style.height).toBe('auto');
      }
    } finally { act(() => root.unmount()); }
  }
);

test('landscape crop trial follows native loading and cannot survive a replacement source or stale callback', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  const render = src => act(() => root.render(<ArticleCardImage src={src}
    landscapeFrameClassName="trial-landscape-frame" landscapeImageClassName="trial-landscape-image" />));
  try {
    render('/old.jpg');
    const oldImage = host.querySelector('img');
    expect(oldImage.className).not.toContain('trial-landscape-image');
    Object.defineProperties(oldImage, { naturalWidth: { value: 1200 }, naturalHeight: { value: 675 } });
    act(() => oldImage.dispatchEvent(new Event('load')));
    expect(host.querySelector('img').className).toContain('trial-landscape-image');
    render('/portrait.jpg');
    act(() => oldImage.dispatchEvent(new Event('load')));
    const img = host.querySelector('img');
    expect(img.className).not.toContain('trial-landscape-image');
    Object.defineProperties(img, { naturalWidth: { value: 640 }, naturalHeight: { value: 800 } });
    act(() => img.dispatchEvent(new Event('load')));
    expect(img.className).toContain('object-contain');
    expect(img.className).not.toContain('trial-landscape-image');
  } finally { act(() => root.unmount()); }
});

test.each([[1200, 675], [2560, 1390], [240, 134], [600, 500]])(
  'opted-in landscape reserves its own ratio without fixing or measuring frame height: %s x %s', (width, height) => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div');
    const root = createRoot(host);
    try {
      act(() => root.render(<ArticleCardImage src="/landscape.jpg" alt="Local photograph"
        imageDimensions={{ url: '/landscape.jpg', width, height }}
        landscapeFrameClassName="lg:self-stretch" landscapeImageClassName="lg:absolute lg:!h-full"
        landscapeMinimumClassName="hidden max-sm:block lg:block" />));
      const reserve = host.querySelector('span[aria-hidden="true"]');
      expect(reserve.style.aspectRatio).toBe(`${width} / ${height}`);
      expect(reserve.className).toBe('w-full hidden max-sm:block lg:block');
      expect(reserve.style.height).toBe('');
      expect(reserve.style.position).toBe('');
      expect(host.firstChild.style.height).toBe('');
      expect(host.firstChild.className).toContain('lg:self-stretch');
      expect(host.querySelector('img').className).toContain('lg:absolute lg:!h-full');
      expect(host.querySelector('img').alt).toBe('Local photograph');
    } finally { act(() => root.unmount()); }
  }
);

test.each([[640, 800], [800, 800], [undefined, undefined]])(
  'natural minimum does not alter portrait, square or unknown presentation: %s x %s', (width, height) => {
    global.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement('div');
    const root = createRoot(host);
    try {
      act(() => root.render(<ArticleCardImage src="/image.jpg"
        imageDimensions={width ? { url: '/image.jpg', width, height } : undefined}
        landscapeMinimumClassName="block" />));
      expect(host.querySelector('span')).toBeNull();
      if (height > width) expect(host.firstChild.style.aspectRatio).toBe('640 / 800');
    } finally { act(() => root.unmount()); }
  }
);

test('natural minimum is absent for default consumers and non-rendered images', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  const props = { src: '/image.jpg', imageDimensions: { url: '/image.jpg', width: 1200, height: 675 } };
  try {
    act(() => root.render(<ArticleCardImage {...props} />));
    expect(host.querySelector('span')).toBeNull();
    act(() => root.render(<ArticleCardImage {...props} renderImage={false} landscapeMinimumClassName="block" />));
    expect(host.firstChild.children).toHaveLength(0);
  } finally { act(() => root.unmount()); }
});

test('natural minimum uses current native dimensions and rejects mismatched metadata and stale loads', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.createElement('div');
  const root = createRoot(host);
  const render = src => act(() => root.render(<ArticleCardImage src={src}
    imageDimensions={{ url: '/different.jpg', width: 1200, height: 675 }} landscapeMinimumClassName="block" />));
  try {
    render('/first.jpg');
    expect(host.querySelector('span')).toBeNull();
    const oldImage = host.querySelector('img');
    Object.defineProperties(oldImage, { naturalWidth: { value: 1200 }, naturalHeight: { value: 675 } });
    act(() => oldImage.dispatchEvent(new Event('load')));
    expect(host.querySelector('span').style.aspectRatio).toBe('1200 / 675');
    render('/replacement.jpg');
    act(() => oldImage.dispatchEvent(new Event('load')));
    expect(host.querySelector('span')).toBeNull();
    const image = host.querySelector('img');
    Object.defineProperties(image, { naturalWidth: { value: 240 }, naturalHeight: { value: 134 } });
    act(() => image.dispatchEvent(new Event('load')));
    expect(host.querySelector('span').style.aspectRatio).toBe('240 / 134');
    act(() => image.dispatchEvent(new Event('error')));
    expect(host.querySelector('span')).toBeNull();
  } finally { act(() => root.unmount()); }
});
