import React from 'react';
import { useResourceLanguage } from '../language';
import { RESOURCE_TEXT } from '../text';

export const QuoteCta: React.FC = () => {
  const text = RESOURCE_TEXT[useResourceLanguage()].cta;
  return (
    <section className='flex flex-col items-start justify-between gap-6 rounded-xl bg-navy p-6 text-white ring-1 ring-white/10'>
      <div>
        <h2 className='text-xl font-semibold'>{text.title}</h2>
        <p className='mt-2 break-keep text-sm leading-relaxed text-gray-300'>{text.text}</p>
      </div>
      <a
        href='/signup'
        className='inline-flex min-h-[44px] items-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-600'
      >
        {text.button}
      </a>
    </section>
  );
};
