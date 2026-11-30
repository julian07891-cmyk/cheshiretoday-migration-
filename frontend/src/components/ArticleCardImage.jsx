import React from 'react';
import { getArticleImageDimensions } from '../utils/articleImageDimensions';

// Keep landscape frames intact; portraits use the same width at their own ratio.
export default function ArticleCardImage({
  src, imageDimensions, frameClassName = '', children, renderImage = true,
  className = '', coverClassName = '', portraitFrameClassName = '', nonPortraitFrameClassName = '',
  landscapeFrameClassName = '', landscapeImageClassName = '', landscapeMinimumClassName = '',
  onLoad, onError, ...props
}) {
  const imageRef = React.useRef(null);
  const currentSource = React.useRef(src);
  currentSource.current = src;
  const [loadedSize, setLoadedSize] = React.useState(null);
  const isCurrent = element => currentSource.current === src && element?.getAttribute('src') === src;
  const rememberSize = React.useCallback(element => {
    if (currentSource.current !== src || element?.getAttribute('src') !== src) return false;
    const { naturalWidth: width, naturalHeight: height } = element;
    if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) {
      setLoadedSize(previous => previous?.src === src && previous.width === width && previous.height === height
        ? previous : { src, width, height });
    }
    return true;
  }, [src]);
  React.useLayoutEffect(() => {
    if (imageRef.current?.complete) rememberSize(imageRef.current);
  }, [rememberSize]);

  const verified = getArticleImageDimensions({ image: src, image_dimensions: imageDimensions });
  const dimensions = loadedSize?.src === src ? loadedSize : verified;
  const portrait = Boolean(dimensions && dimensions.height > dimensions.width);
  const landscape = Boolean(dimensions && dimensions.width > dimensions.height);

  const portraitStyle = portrait ? {
    aspectRatio: `${dimensions.width} / ${dimensions.height}`,
    height: 'auto',
    alignSelf: 'start',
  } : undefined;

  const orientationClassName = portrait ? portraitFrameClassName : nonPortraitFrameClassName;

  return <div className={`${frameClassName}${orientationClassName ? ` ${orientationClassName}` : ''}${landscape && landscapeFrameClassName ? ` ${landscapeFrameClassName}` : ''}`} style={portraitStyle}>
    {children}
    {renderImage && landscape && landscapeMinimumClassName ? <span
      aria-hidden="true"
      className={`w-full ${landscapeMinimumClassName}`}
      // Reserve the natural height in flow; the existing frame may still stretch taller.
      style={{ aspectRatio: `${dimensions.width} / ${dimensions.height}` }}
    /> : null}
    {renderImage ? <img
      {...props}
      key={src}
      ref={imageRef}
      src={src}
      width={portrait ? dimensions.width : props.width}
      height={portrait ? dimensions.height : props.height}
      style={portrait ? { width: '100%', height: 'auto', aspectRatio: portraitStyle.aspectRatio } : undefined}
      className={`${className} ${portrait ? 'object-contain object-center' : `object-cover ${coverClassName}`}${landscape && landscapeImageClassName ? ` ${landscapeImageClassName}` : ''}`}
      onLoad={event => { if (rememberSize(event.currentTarget)) onLoad?.(event); }}
      onError={event => {
        if (!isCurrent(event.currentTarget)) return;
        setLoadedSize(null);
        onError?.(event);
      }}
    /> : null}
  </div>;
}
