import React from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { headingId } from '../headings';
import { useResourceLanguage } from '../language';
import { RESOURCE_TEXT } from '../text';
import { CreditedPhoto } from './CreditedPhoto';

const LINK =
  'font-medium text-brand-blue-600 underline underline-offset-2 hover:text-brand-blue-700 dark:text-brand-blue-300 dark:hover:text-brand-blue-200 break-words';

const plainText = (node: React.ReactNode): string => {
  if (Array.isArray(node)) return node.map(plainText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return plainText(node.props.children);
  }
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
};

// The wrapper scrolls, not the page, when a table is wider than a phone.
// tabIndex lets keyboard users reach that scroll area.
const TableRegion: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const text = RESOURCE_TEXT[useResourceLanguage()].article;
  return (
    <div
      role='region'
      aria-label={text.table}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className='my-6 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700'
    >
      <table className='w-full break-keep border-collapse sm:min-w-[32rem] text-left text-sm tabular-nums'>
        {children}
      </table>
    </div>
  );
};

const components: Components = {
  h1: ({ children }) => <h2 className='mt-12 mb-4 text-2xl font-semibold'>{children}</h2>,
  h2: ({ children }) => (
    <h2
      id={headingId(plainText(children))}
      className='mt-12 mb-4 scroll-mt-20 break-keep text-2xl font-semibold tracking-tight text-gray-900 dark:text-white'
    >
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className='mt-8 mb-3 text-lg font-semibold text-gray-900 dark:text-white'>{children}</h3>
  ),
  p: ({ children }) => <p className='my-4'>{children}</p>,
  ul: ({ children }) => <ul className='my-4 list-disc space-y-3 pl-5'>{children}</ul>,
  ol: ({ start, children }) => (
    <ol start={start} className='my-4 list-decimal space-y-3 pl-5'>
      {children}
    </ol>
  ),
  strong: ({ children }) => (
    <strong className='font-semibold text-gray-900 dark:text-white'>{children}</strong>
  ),
  hr: () => <hr className='my-10 border-gray-200 dark:border-gray-800' />,
  blockquote: ({ children }) => (
    <blockquote className='my-6 rounded-xl border border-brand-blue-100 bg-brand-blue-50 px-5 py-1 text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100'>
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    const external = /^https?:\/\//.test(href ?? '');
    return (
      <a
        href={href}
        className={LINK}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  },
  img: ({ src, alt }) => (
    <CreditedPhoto
      src={typeof src === 'string' ? src : undefined}
      alt={alt ?? ''}
      className='my-6'
      imageClassName='h-auto max-w-full rounded-xl'
    />
  ),
  table: ({ children }) => <TableRegion>{children}</TableRegion>,
  thead: ({ children }) => (
    <thead className='bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-200'>
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th scope='col' className='px-3 py-3 font-semibold sm:px-4'>
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className='border-t border-gray-200 px-3 py-3 sm:px-4 dark:border-gray-700'>{children}</td>
  ),
};

/** Article body. Raw HTML is not rendered. `singleTilde` is off because Korean
 *  ranges ("12월 14일~17일 … 20일~22일") would otherwise become strikethrough. */
export const MarkdownBody: React.FC<{ children: string }> = ({ children }) => (
  <div className='text-base leading-relaxed text-gray-700 dark:text-gray-300'>
    <Markdown remarkPlugins={[[remarkGfm, { singleTilde: false }]]} components={components}>
      {children}
    </Markdown>
  </div>
);
