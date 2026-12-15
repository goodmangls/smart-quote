import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  parseCategory,
  RESOURCE_CATEGORIES,
} from '@/features/resources/categories';
import { QuoteCta } from '@/features/resources/components/QuoteCta';
import { ResourceCard } from '@/features/resources/components/ResourceCard';
import { ResourceLayout } from '@/features/resources/components/ResourceLayout';
import { SubscribeForm } from '@/features/resources/components/SubscribeForm';
import { LIST_HEAD } from '@/features/resources/head';
import { filterResources, RESOURCES } from '@/features/resources/resources';
import { useDocumentHead } from '@/features/resources/useDocumentHead';

const FILTERS = [
  { category: null, label: '전체', to: '/resources' },
  ...RESOURCE_CATEGORIES.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    to: `/resources?type=${category}`,
  })),
];

export const ResourcesPage: React.FC = () => {
  useDocumentHead(LIST_HEAD);
  const [params] = useSearchParams();
  const active = parseCategory(params.get('type'));
  const resources = filterResources(RESOURCES, active);

  return (
    <ResourceLayout>
      <div className='mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
        <h1 className='text-3xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-4xl'>
          물류 리소스
        </h1>
        <p className='mt-3 max-w-2xl break-keep leading-relaxed text-gray-600 dark:text-gray-300'>
          해상·항공 운임과 선복, 항만·통관 소식을 화주와 물류 담당자의 눈높이로 정리합니다.
        </p>

        <nav aria-label='카테고리' className='mt-8 flex flex-wrap gap-2'>
          {FILTERS.map(({ category, label, to }) => (
            <Link
              key={to}
              to={to}
              aria-current={category === active ? 'page' : undefined}
              className={`inline-flex min-h-[44px] items-center rounded-lg border px-4 text-sm font-medium transition-colors ${
                category === active
                  ? 'border-brand-blue bg-brand-blue text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {resources.length > 0 ? (
          <div className='mt-8 grid gap-4 sm:grid-cols-2'>
            {resources.map((resource, index) => (
              <ResourceCard key={resource.slug} resource={resource} lead={index === 0} />
            ))}
          </div>
        ) : (
          <p className='mt-8 rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center text-gray-600 dark:border-gray-700 dark:text-gray-300'>
            이 카테고리에는 아직 글이 없습니다.{' '}
            <Link
              to='/resources'
              className='font-medium text-brand-blue-600 underline dark:text-brand-blue-300'
            >
              전체 글 보기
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
