import React, { useEffect } from 'react';
import { Link, useNavigationType, useParams } from 'react-router-dom';
import { CategoryBadge } from '@/features/resources/components/CategoryBadge';
import { CreditedPhoto } from '@/features/resources/components/CreditedPhoto';
import { MarkdownBody } from '@/features/resources/components/MarkdownBody';
import { QuoteCta } from '@/features/resources/components/QuoteCta';
import { ResourceLayout } from '@/features/resources/components/ResourceLayout';
import { SubscribeForm } from '@/features/resources/components/SubscribeForm';
import { TableOfContents } from '@/features/resources/components/TableOfContents';
import { articleHead } from '@/features/resources/head';
import { resourcesPath, useResourceLanguage } from '@/features/resources/language';
import type { Resource } from '@/features/resources/parseResource';
import {
  findResource,
  formatDate,
  readingMinutes,
  RESOURCES,
} from '@/features/resources/resources';
import { RESOURCE_TEXT } from '@/features/resources/text';
import { useDocumentHead } from '@/features/resources/useDocumentHead';
import { ResourceNotFoundPage } from './ResourceNotFoundPage';

const NeighbourLink: React.FC<{ label: string; resource: Resource; end?: boolean }> = ({
  label,
  resource,
  end = false,
}) => (
  <Link
    to={resourcesPath(useResourceLanguage(), resource.slug)}
    className={`group rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-brand-blue-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-brand-blue-400 ${
      end ? 'sm:col-start-2 sm:text-right' : ''
    }`}
  >
    <span className='text-sm text-gray-600 dark:text-gray-400'>{label}</span>
    <span className='mt-1 block break-keep font-semibold text-gray-900 group-hover:text-brand-blue-600 dark:text-white dark:group-hover:text-brand-blue-300'>
      {resource.title}
    </span>
  </Link>
);

const Article: React.FC<{ resource: Resource; older?: Resource; newer?: Resource }> = ({
  resource,
  older,
  newer,
}) => {
  const language = useResourceLanguage();
  const { article, minutes } = RESOURCE_TEXT[language];
  useDocumentHead(articleHead(resource, language));
  // Only when moving from one page to another. On a first visit the reader may
  // already have scrolled the static HTML, and the browser handles #section links.
  const navigation = useNavigationType();
  useEffect(() => {
    if (navigation !== 'POP') window.scrollTo(0, 0);
  }, [resource.slug, navigation]);

  return (
    <ResourceLayout slug={resource.slug}>
      <div className='mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14'>
        <Link
          to={resourcesPath(language)}
          className='inline-flex min-h-[44px] items-center text-sm font-medium text-brand-blue-600 hover:underline dark:text-brand-blue-300'
        >
          {article.back}
        </Link>
        <article className='mt-3'>
          <header>
            <div className='flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400'>
              <CategoryBadge category={resource.category} />
              <time dateTime={resource.date}>{formatDate(resource.date, language)}</time>
              <span>{minutes(readingMinutes(resource.body, language))}</span>
            </div>
            <h1 className='mt-4 text-balance break-keep text-3xl font-semibold leading-tight tracking-tight text-gray-900 dark:text-white sm:text-4xl'>
              {resource.title}
            </h1>
            {resource.cover && (
              <CreditedPhoto
                src={resource.cover}
                alt={resource.coverAlt ?? ''}
                className='mt-8'
                imageClassName='h-auto w-full rounded-xl'
                priority
              />
            )}
          </header>
          <TableOfContents body={resource.body} />
          <div className='mt-8'>
            <MarkdownBody>{resource.body}</MarkdownBody>
          </div>
        </article>

        {(older || newer) && (
          <nav aria-label={article.neighbours} className='mt-12 grid gap-4 sm:grid-cols-2'>
            {older && <NeighbourLink label={article.older} resource={older} />}
            {newer && <NeighbourLink label={article.newer} resource={newer} end />}
          </nav>
        )}

        <div className='mt-12 space-y-4'>
          <SubscribeForm />
          <QuoteCta />
        </div>
      </div>
    </ResourceLayout>
  );
};

export const ResourceArticlePage: React.FC = () => {
  const { slug } = useParams();
  const found = findResource(RESOURCES[useResourceLanguage()], slug);
  return found ? <Article {...found} /> : <ResourceNotFoundPage />;
};
