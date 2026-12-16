import React, { useId } from 'react';
import { useResourceLanguage } from '../language';
import { RESOURCE_TEXT } from '../text';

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
  const text = RESOURCE_TEXT[useResourceLanguage()].subscribe;
  return (
    <section
      aria-labelledby={`${id}-title`}
      className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800'
    >
      <h2 id={`${id}-title`} className='text-xl font-semibold text-gray-900 dark:text-white'>
        {text.title}
      </h2>
      <p className='mt-2 break-keep text-sm text-gray-600 dark:text-gray-300'>{text.text}</p>
      <form onSubmit={(e) => e.preventDefault()} className='mt-4'>
        <fieldset disabled aria-describedby={`${id}-status`} className='space-y-4'>
          <legend className='sr-only'>{text.legend}</legend>
          <div>
            <label
              htmlFor={`${id}-email`}
              className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200'
            >
              {text.email}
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
                {text.button}
              </button>
            </div>
          </div>
          <div className='flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300'>
            <input id={`${id}-consent`} type='checkbox' className='mt-1 h-4 w-4 shrink-0' />
            <label htmlFor={`${id}-consent`} className='break-keep'>
              {text.consent}
            </label>
          </div>
        </fieldset>
        <p id={`${id}-status`} className='mt-3 text-sm text-gray-600 dark:text-gray-400'>
          {text.status}
        </p>
      </form>
    </section>
  );
};
