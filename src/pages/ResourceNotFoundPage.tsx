import React from 'react';
import { Link } from 'react-router-dom';
import { ResourceLayout } from '@/features/resources/components/ResourceLayout';
import { NOT_FOUND_HEAD } from '@/features/resources/head';
import { useDocumentHead } from '@/features/resources/useDocumentHead';

export const ResourceNotFoundPage: React.FC = () => {
  useDocumentHead(NOT_FOUND_HEAD);
  return (
    <ResourceLayout>
      <div className='mx-auto max-w-3xl px-4 py-24 sm:px-6'>
        <h1 className='text-3xl font-semibold tracking-tight text-gray-900 dark:text-white'>
          페이지를 찾을 수 없습니다
        </h1>
        <p className='mt-3 text-gray-600 dark:text-gray-300'>글이 없거나 주소가 바뀌었습니다.</p>
        <Link
          to='/resources'
          className='mt-6 inline-block font-medium text-brand-blue-600 underline dark:text-brand-blue-300'
        >
          전체 글 보기
        </Link>
      </div>
    </ResourceLayout>
  );
};
