import React from 'react';
import { Link } from 'react-router-dom';
import type { Resource } from '../parseResource';
import { formatDate } from '../resources';
import { CategoryBadge } from './CategoryBadge';

interface Props {
  resource: Resource;
  /** The newest article leads the list with a larger title. */
  lead?: boolean;
}

export const ResourceCard: React.FC<Props> = ({ resource, lead = false }) => (
  <article
    className={`group relative flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm transition-colors hover:border-brand-blue-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-brand-blue-400 ${
      lead ? 'p-6 sm:col-span-2 sm:p-8' : 'p-5'
    }`}
  >
    <div className='flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400'>
      <CategoryBadge category={resource.category} />
      <time dateTime={resource.date}>{formatDate(resource.date)}</time>
    </div>
    <h2
      className={`mt-3 text-balance break-keep font-semibold tracking-tight text-gray-900 group-hover:text-brand-blue-600 dark:text-white dark:group-hover:text-brand-blue-300 ${
        lead ? 'text-2xl sm:text-3xl' : 'text-lg'
      }`}
    >
      {/* The stretched link makes the whole card clickable with one tab stop. */}
      <Link
        to={`/resources/${resource.slug}`}
        className='after:absolute after:inset-0 after:rounded-xl'
      >
        {resource.title}
      </Link>
    </h2>
    <p className='mt-3 max-w-3xl break-keep leading-relaxed text-gray-600 dark:text-gray-300'>
      {resource.summary}
    </p>
  </article>
);
