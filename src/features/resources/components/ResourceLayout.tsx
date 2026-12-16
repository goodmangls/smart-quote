import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { useTheme } from '@/contexts/ThemeContext';
import { resourcesPath, useResourceLanguage } from '../language';
import { hasArticle } from '../resources';
import { RESOURCE_TEXT } from '../text';
import { useScrollToTop } from '../useScrollToTop';
import { ResourceMenu } from './ResourceMenu';

const NAV_LINK =
  'min-h-[44px] items-center px-1.5 sm:px-2 text-sm font-medium text-gray-600 transition-colors hover:text-brand-blue-600 dark:text-gray-300 dark:hover:text-white';

/**
 * Own header instead of the app's: that one needs AuthProvider, which holds the
 * whole screen on a spinner until the API answers. Articles must stay readable
 * while the API is down or waking up.
 *
 * Links out of /resources are plain <a>, so the app starts from its own HTML.
 */
export const ResourceLayout: React.FC<{
  children: React.ReactNode;
  /** The article on screen, so the language link can open its translation. */
  slug?: string;
}> = ({ children, slug }) => {
  const language = useResourceLanguage();
  const { search } = useLocation();
  useScrollToTop();
  const text = RESOURCE_TEXT[language].nav;
  const other = language === 'ko' ? 'en' : 'ko';
  const translation =
    slug && hasArticle(other, slug)
      ? resourcesPath(other, slug)
      : `${resourcesPath(other)}${slug ? '' : search}`;
  const { isDarkMode, toggleDarkMode } = useTheme();
  return (
    <div className='flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950'>
      <header className='sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8'>
          <a
            href='/'
            className='inline-flex min-h-[44px] items-center text-lg font-bold tracking-tight sm:text-xl text-gray-900 dark:text-white'
          >
            BridgeLogis
          </a>
          <nav aria-label={text.label} className='flex items-center sm:gap-2'>
            <ResourceMenu className={`${NAV_LINK} inline-flex`} />
            <a href='/login' className={`${NAV_LINK} hidden sm:inline-flex`}>
              {text.login}
            </a>
            <Link
              to={translation}
              hrefLang={other}
              lang={other}
              className={`${NAV_LINK} inline-flex min-w-[44px] justify-center whitespace-nowrap`}
            >
              {/* The short form is what fits next to the logo on a 320px phone. */}
              <span aria-hidden='true' className='sm:hidden'>
                {other === 'ko' ? '한글' : 'EN'}
              </span>
              <span className='sr-only sm:not-sr-only'>
                {other === 'ko' ? '한국어' : 'English'}
              </span>
            </Link>
            <button
              type='button'
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? text.lightMode : text.darkMode}
              className='inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-gray-600 transition-colors hover:text-brand-blue-600 dark:text-gray-300 dark:hover:text-white'
            >
              {isDarkMode ? <Sun className='h-5 w-5' /> : <Moon className='h-5 w-5' />}
            </button>
          </nav>
        </div>
      </header>
      <main className='flex-1'>{children}</main>
      <Footer />
    </div>
  );
};
