import React from 'react';

const LARGE = /^(\/photos\/[a-z0-9-]+)-1440\.webp$/;

/** On phones `sizes` asks for two thirds of the real width. Their screens have
 *  three pixels per point, and a photo sharp at two looks the same for half the
 *  download. */
export const ARTICLE_SIZES = '(min-width: 768px) 45rem, (min-width: 640px) 100vw, 67vw';

interface Props {
  src?: string;
  alt: string;
  /** Rendered width, so the browser can pick the smaller file. */
  sizes: string;
  className?: string;
  /** Only for a photo visible without scrolling. */
  priority?: boolean;
}

/** Site photos are 16:9 and stored as `/photos/<name>-1440.webp` and `-880.webp`.
 *  Any other image is shown as it is. */
export const ArticlePhoto: React.FC<Props> = ({ src, alt, sizes, className, priority = false }) => {
  const base = src?.match(LARGE)?.[1];
  return (
    <img
      {...(base && {
        srcSet: `${base}-880.webp 880w, ${base}-1440.webp 1440w`,
        sizes,
        width: 1440,
        height: 810,
      })}
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
    />
  );
};
