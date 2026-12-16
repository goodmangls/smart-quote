import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { parseCategory, RESOURCE_CATEGORIES } from '@/features/resources/categories';
import { QuoteCta } from '@/features/resources/components/QuoteCta';
import { ResourceCard } from '@/features/resources/components/ResourceCard';
import { ResourceLayout } from '@/features/resources/components/ResourceLayout';
import { SubscribeForm } from '@/features/resources/components/SubscribeForm';
import { listHead } from '@/features/resources/head';
import { resourcesPath, useResourceLanguage } from '@/features/resources/language';
import { filterResources, RESOURCES } from '@/features/resources/resources';
import { RESOURCE_TEXT } from '@/features/resources/text';
import { useDocumentHead } from '@/features/resources/useDocumentHead';
import { KEEP_SCROLL } from '@/features/resources/useScrollToTop';

export const ResourcesPage: React.FC = () => {
  const language = useResourceLanguage();
  const { list, categories } = RESOURCE_TEXT[language];
  const home = resourcesPath(language);
  useDocumentHead(listHead(language));
  const [params] = useSearchParams();
  const active = parseCategory(params.get('type'));
  const [latest, ...earlier] = filterResources(RESOURCES[language], active);
  const filters = [
    { category: null, label: list.all, to: home },
    ...RESOURCE_CATEGORIES.map((category) => ({
      category,
      label: categories[category],
      to: `${home}?type=${category}`,
    })),
  ];

  return (
    <ResourceLayout>
      <div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
        <h1 className='text-3xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-4xl'>
          {list.title}
        </h1>
        <p className='mt-3 max-w-2xl break-keep leading-relaxed text-gray-600 dark:text-gray-300'>
          {list.intro}
        </p>

        <nav
          aria-label={list.filter}
          className='-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden'
        >
          {filters.map(({ category, label, to }) => (
            <Link
              key={to}
              to={to}
              state={KEEP_SCROLL}
              aria-current={category === active ? 'page' : undefined}
              className={`inline-flex min-h-[44px] shrink-0 items-center rounded-lg border px-4 text-sm font-medium transition-colors ${
                category === active
                  ? 'border-brand-blue bg-brand-blue text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {latest ? (
          <div className='mt-8 space-y-6'>
            <ResourceCard resource={latest} wide />
            {earlier.length > 0 && (
              <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
                {earlier.map((resource) => (
                  <ResourceCard key={resource.slug} resource={resource} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className='mt-8 rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center text-gray-600 dark:border-gray-700 dark:text-gray-300'>
            {list.empty}{' '}
            <Link
              to={home}
              className='font-medium text-brand-blue-600 underline dark:text-brand-blue-300'
            >
              {list.viewAll}
            </Link>
          </p>
        )}

        <div className='mt-16 grid gap-4 lg:grid-cols-[3fr_2fr]'>
          <SubscribeForm />
          <QuoteCta />
        </div>
      </div>
    </ResourceLayout>
  );
};
