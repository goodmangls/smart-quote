import React, { useContext } from 'react';
import { InsideLink } from '../insideLink';
import { useResourceLanguage } from '../language';
import { photoCredit } from '../photoCredits';
import { RESOURCE_TEXT } from '../text';
import { ARTICLE_SIZES, ArticlePhoto } from './ArticlePhoto';

interface Props {
  src?: string;
  alt: string;
  className: string;
  imageClassName: string;
  priority?: boolean;
}

/** Article photo with its credit below. Built from spans, not a figure, because
 *  Markdown puts images inside a paragraph. */
export const CreditedPhoto: React.FC<Props> = ({
  src,
  alt,
  className,
  imageClassName,
  priority,
}) => {
  const label = RESOURCE_TEXT[useResourceLanguage()].article.photo;
  const credit = photoCredit(src);
  const name = credit && `${credit.by} / ${credit.source}`;
  const insideLink = useContext(InsideLink);
  return (
    <span className={`block ${className}`}>
      <ArticlePhoto
        src={src}
        alt={alt}
        sizes={ARTICLE_SIZES}
        className={imageClassName}
        priority={priority}
      />
      {credit && (
        <span className='mt-2 block text-xs text-gray-600 dark:text-gray-400'>
          {label}:{' '}
          {insideLink ? (
            name
          ) : (
            <a
              href={`https://unsplash.com/photos/${credit.id}`}
              target='_blank'
              rel='noopener noreferrer'
              className='underline underline-offset-2 hover:text-gray-900 dark:hover:text-white'
            >
              {name}
            </a>
          )}
        </span>
      )}
    </span>
  );
};
