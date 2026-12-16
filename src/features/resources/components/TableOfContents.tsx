import React from 'react';
import { ChevronDown } from 'lucide-react';
import { sectionHeadings } from '../headings';
import { useResourceLanguage } from '../language';
import { RESOURCE_TEXT } from '../text';

/** Closed at first, so the article still starts near the top of a phone. */
export const TableOfContents: React.FC<{ body: string }> = ({ body }) => {
  const { contents } = RESOURCE_TEXT[useResourceLanguage()].article;
  const headings = sectionHeadings(body);
  if (headings.length < 3) return null;
  return (
    <details className='group mt-8 rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'>
      <summary className='flex min-h-[48px] cursor-pointer list-none items-center justify-between px-5 font-semibold text-gray-900 dark:text-white [&::-webkit-details-marker]:hidden'>
        {contents}
        <ChevronDown
          aria-hidden='true'
          className='h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none'
        />
      </summary>
      <nav
        aria-label={contents}
        className='border-t border-gray-200 px-5 py-2 dark:border-gray-700'
      >
        <ol>
          {headings.map(({ id, text }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className='flex min-h-[44px] items-center break-keep py-1 text-gray-700 hover:text-brand-blue-600 dark:text-gray-200 dark:hover:text-brand-blue-300'
              >
                {text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
};
