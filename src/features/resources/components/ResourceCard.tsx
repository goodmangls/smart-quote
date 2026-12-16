import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock } from 'lucide-react';
import { resourcesPath, useResourceLanguage } from '../language';
import type { Resource } from '../parseResource';
import { formatDate, readingMinutes } from '../resources';
import { RESOURCE_TEXT } from '../text';
import { ArticlePhoto } from './ArticlePhoto';
import { CategoryBadge } from './CategoryBadge';

interface Props {
  resource: Resource;
  /** A wide card with the summary, for the newest article at the top of the list. */
  wide?: boolean;
}

export const ResourceCard: React.FC<Props> = ({ resource, wide = false }) => {
  const language = useResourceLanguage();
  const media = `aspect-video w-full ${wide ? 'md:aspect-auto md:w-5/12 md:shrink-0' : ''}`;
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-colors hover:border-brand-blue-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-brand-blue-400 ${
        wide ? 'md:flex-row' : ''
      }`}
    >
      {/* Decorative here: the card's link already names the article. */}
      {resource.cover ? (
        <ArticlePhoto
          src={resource.cover}
          alt=''
          sizes={
            wide
              ? '(min-width: 768px) 30rem, (min-width: 640px) 100vw, 67vw'
              : '(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 67vw'
          }
          className={`${media} object-cover`}
          priority={wide}
        />
      ) : (
        <div
          aria-hidden='true'
          className={`${media} bg-navy bg-[radial-gradient(circle,rgba(255,255,255,0.22)_1px,transparent_1px)] bg-[length:24px_24px]`}
        />
      )}
      <div className={`flex flex-1 flex-col ${wide ? 'p-6 sm:p-8' : 'p-5'}`}>
        <div>
          <CategoryBadge category={resource.category} />
        </div>
        <h2
          className={`mt-3 break-keep font-semibold tracking-tight text-gray-900 group-hover:text-brand-blue-600 dark:text-white dark:group-hover:text-brand-blue-300 ${
            wide ? 'text-balance text-2xl sm:text-3xl' : 'line-clamp-3 text-xl'
          }`}
        >
          {/* The stretched link makes the whole card clickable with one tab stop. */}
          <Link
            to={resourcesPath(language, resource.slug)}
            className='after:absolute after:inset-0 after:rounded-xl'
          >
            {resource.title}
          </Link>
        </h2>
        {wide && (
          <p className='mt-3 break-keep leading-relaxed text-gray-600 dark:text-gray-300'>
            {resource.summary}
          </p>
        )}
        <div className='mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-6 text-sm text-gray-600 dark:text-gray-400'>
          <span className='inline-flex items-center gap-1.5'>
            <Clock aria-hidden='true' className='h-4 w-4' />
            {RESOURCE_TEXT[language].minutes(readingMinutes(resource.body, language))}
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <CalendarDays aria-hidden='true' className='h-4 w-4' />
            <time dateTime={resource.date}>{formatDate(resource.date, language)}</time>
          </span>
        </div>
      </div>
    </article>
  );
};
