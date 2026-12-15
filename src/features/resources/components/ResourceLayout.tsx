import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { useTheme } from '@/contexts/ThemeContext';

const NAV_LINK =
  'inline-flex min-h-[44px] items-center px-2 text-sm font-medium text-gray-600 transition-colors hover:text-brand-blue-600 dark:text-gray-300 dark:hover:text-white';

/**
 * Own header instead of the app's: that one needs AuthProvider, which holds the
 * whole screen on a spinner until the API answers. Articles must stay readable
 * while the API is down or waking up.
 *
 * Links out of /resources are plain <a>, so the app starts from its own HTML.
 */
export const ResourceLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  return (
    <div className='flex min-h-screen flex-col bg-gray-50 dark:bg-gray-950'>
      <header className='sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950'>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8'>
          <a href='/' className='text-xl font-bold tracking-tight text-gray-900 dark:text-white'>
            BridgeLogis
          </a>
          <nav aria-label='주요 메뉴' className='flex items-center sm:gap-2'>
            <Link to='/resources' className={NAV_LINK}>
              리소스
            </Link>
            <a href='/login' className={NAV_LINK}>
              로그인
            </a>
            <button
              type='button'
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기'}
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
