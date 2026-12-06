import { useState, type ImgHTMLAttributes } from 'react';
import { useDarkTheme } from '@/hooks/useDarkTheme';
import { DARK_PLACEHOLDER, LIGHT_PLACEHOLDER } from './placeholder';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string;
  alt?: string;
  /** Shown when `src` is empty or fails to load. Without it a built-in light or dark picture is used. */
  fallback?: string;
}

export function Image({ src, alt = '', fallback, onError, ...rest }: ImageProps) {
  const { isDark } = useDarkTheme();
  // The src that failed, so a new src gets its own try.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const resolvedFallback = fallback ?? (isDark ? DARK_PLACEHOLDER : LIGHT_PLACEHOLDER);
  const isUsingFallback = !src || failedSrc === src;

  return (
    <img
      {...rest}
      src={isUsingFallback ? resolvedFallback : src}
      alt={alt}
      onError={(event) => {
        if (!isUsingFallback && src) setFailedSrc(src);
        onError?.(event);
      }}
    />
  );
}

export default Image;
