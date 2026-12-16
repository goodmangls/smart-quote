import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { resourcesPath, toResourceLanguage } from '@/features/resources/language';

export const Footer: React.FC = () => {
  const { language, t } = useLanguage();
  return (
    <footer className="bg-gray-100 dark:bg-gray-900 py-8 border-t border-gray-200 dark:border-gray-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 text-center">
        {/* Plain <a>: /resources runs outside the signed-in app. */}
        <a
          href={resourcesPath(toResourceLanguage(language))}
          className="inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-gray-600 hover:text-brand-blue-600 dark:text-gray-300 dark:hover:text-white transition-colors"
        >
          {t('nav.resources')}
        </a>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('landing.footer').replace('2026', String(new Date().getFullYear()))}
        </p>
      </div>
    </footer>
  );
};
