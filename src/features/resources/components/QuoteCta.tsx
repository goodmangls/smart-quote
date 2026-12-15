import React from 'react';

export const QuoteCta: React.FC = () => (
  <section className='flex flex-col items-start justify-between gap-6 rounded-xl bg-navy p-6 text-white ring-1 ring-white/10'>
    <div>
      <h2 className='text-xl font-semibold'>특송 운임을 바로 확인하세요</h2>
      <p className='mt-2 break-keep text-sm leading-relaxed text-gray-300'>
        UPS·DHL·FedEx 운임을 한 번에 비교하고 견적을 저장할 수 있습니다.
      </p>
    </div>
    <a
      href='/signup'
      className='inline-flex min-h-[44px] items-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-600'
    >
      견적 시작하기
    </a>
  </section>
);
