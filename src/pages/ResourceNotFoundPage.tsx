import React from 'react';
import { Link } from 'react-router-dom';
import { ResourceLayout } from '@/features/resources/components/ResourceLayout';
import { notFoundHead } from '@/features/resources/head';
import { resourcesPath, useResourceLanguage } from '@/features/resources/language';
import { RESOURCE_TEXT } from '@/features/resources/text';
import { useDocumentHead } from '@/features/resources/useDocumentHead';

export const ResourceNotFoundPage: React.FC = () => {
  const language = useResourceLanguage();
  const { notFound, list } = RESOURCE_TEXT[language];
  useDocumentHead(notFoundHead(language));
  return (
    <ResourceLayout>
      <div className='mx-auto max-w-3xl px-4 py-24 sm:px-6'>
        <h1 className='text-3xl font-semibold tracking-tight text-gray-900 dark:text-white'>
          {notFound.title}
        </h1>
        <p className='mt-3 text-gray-600 dark:text-gray-300'>{notFound.text}</p>
        <Link
          to={resourcesPath(language)}
          className='mt-6 inline-block font-medium text-brand-blue-600 underline dark:text-brand-blue-300'
        >
          {list.viewAll}
        </Link>
      </div>
    </ResourceLayout>
  );
};
