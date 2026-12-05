import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LANGUAGE_TAGS } from '@/i18n/translations';

export const SurchargeNotice: React.FC = () => {
  const { t, language } = useLanguage();
  return (
    <div className='px-4 py-2.5 border-t border-gray-100 dark:border-gray-700'>
      <div className='flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400'>
        <AlertTriangle className='w-3.5 h-3.5 flex-shrink-0 mt-0.5' />
        {/* Translated, inside a widget marked lang="en" — so it carries its own tag. */}
        <p lang={LANGUAGE_TAGS[language]} className='[&:lang(ko)]:break-keep'>{t('admin.surcharge.notice')}</p>
      </div>
    </div>
  );
};
