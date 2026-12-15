import React, { useId } from 'react';

/**
 * Placeholder: there is nowhere to store an address yet, so the form is disabled
 * rather than accepting an email and dropping it.
 *
 * TODO(newsletter): connect a subscription backend (or an email service), then
 * remove `disabled`, submit the form, and show success and error states. Before
 * that, confirm the consent wording and publish a privacy policy to link here.
 */
export const SubscribeForm: React.FC = () => {
  const id = useId();
  return (
    <section
      aria-labelledby={`${id}-title`}
      className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800'
    >
      <h2 id={`${id}-title`} className='text-xl font-semibold text-gray-900 dark:text-white'>
        뉴스레터 구독
      </h2>
      <p className='mt-2 break-keep text-sm text-gray-600 dark:text-gray-300'>
        한 주의 해상·항공 운임과 물류 소식을 이메일로 보내 드립니다.
      </p>
      <form onSubmit={(e) => e.preventDefault()} className='mt-4'>
        <fieldset disabled aria-describedby={`${id}-status`} className='space-y-4'>
          <legend className='sr-only'>뉴스레터 구독 신청</legend>
          <div>
            <label
              htmlFor={`${id}-email`}
              className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200'
            >
              이메일
            </label>
            <div className='flex flex-col gap-2 sm:flex-row'>
              <input
                id={`${id}-email`}
                type='email'
                autoComplete='email'
                placeholder='name@company.com'
                className='min-h-[44px] w-full min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-3.5 text-sm disabled:cursor-not-allowed disabled:bg-gray-50 dark:border-gray-700 dark:bg-gray-900'
              />
              <button
                type='submit'
                className='min-h-[44px] shrink-0 rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-700 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200'
              >
                구독 (준비 중)
              </button>
            </div>
          </div>
          <div className='flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300'>
            <input id={`${id}-consent`} type='checkbox' className='mt-1 h-4 w-4 shrink-0' />
            <label htmlFor={`${id}-consent`} className='break-keep'>
              (필수) 개인정보 수집·이용에 동의합니다. 수집 항목: 이메일 주소 / 이용 목적: 뉴스레터
              발송 / 보유 기간: 구독 해지 시까지
            </label>
          </div>
        </fieldset>
        <p id={`${id}-status`} className='mt-3 text-sm text-gray-600 dark:text-gray-400'>
          구독 신청은 준비 중입니다. 지금은 이메일을 수집하지 않습니다.
        </p>
      </form>
    </section>
  );
};
