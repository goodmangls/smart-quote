import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { RESOURCE_CATEGORIES } from '../categories';
import { resourcesPath, useResourceLanguage } from '../language';
import { RESOURCES } from '../resources';
import { RESOURCE_TEXT } from '../text';
import { ArticlePhoto } from './ArticlePhoto';

// Underscores, because article heading anchors only have letters, digits and hyphens.
const PANEL_ID = 'resource_menu';
const HEADING = 'text-sm font-medium text-gray-600 dark:text-gray-400';
const ITEM =
  'group block rounded-lg py-2 font-semibold text-gray-900 hover:text-brand-blue-600 dark:text-white dark:hover:text-brand-blue-300';
const HINT = 'block text-sm font-normal text-gray-600 dark:text-gray-400';

/** Opens on click, not hover, so touch and keyboard work the same way. The panel
 *  is positioned against the sticky header, the nearest positioned ancestor. */
export const ResourceMenu: React.FC<{ className: string }> = ({ className }) => {
  const language = useResourceLanguage();
  const { menu, nav, list, categories, categoryHints } = RESOURCE_TEXT[language];
  const articles = RESOURCES[language];
  const latest = articles[0];
  // A category without articles would lead to an empty page, so it waits until
  // its first article is published.
  const filled = RESOURCE_CATEGORIES.filter((category) =>
    articles.some((resource) => resource.category === category),
  );
  // Tied to the page it was opened on, so following a link closes it at once.
  const { key } = useLocation();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === key;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Going back to that page must not open the menu again, also when the browser
  // restores it from its cache, which fires pageshow but not popstate.
  useEffect(() => {
    const close = () => setOpenOn(null);
    // pageshow also fires at the end of a first load, when a reader on a slow
    // connection may just have opened the menu.
    const closeIfRestored = (event: PageTransitionEvent) => {
      if (event.persisted) close();
    };
    window.addEventListener('popstate', close);
    window.addEventListener('pageshow', closeIfRestored);
    return () => {
      window.removeEventListener('popstate', close);
      window.removeEventListener('pageshow', closeIfRestored);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpenOn(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpenOn(null);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={root}>
      <button
        ref={button}
        type='button'
        aria-expanded={open}
        aria-controls={PANEL_ID}
        onClick={() => setOpenOn(open ? null : key)}
        className={`${className} gap-1`}
      >
        {nav.resources}
        <ChevronDown
          aria-hidden='true'
          className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        id={PANEL_ID}
        hidden={!open}
        className='absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-gray-200 bg-white shadow-lg dark:border-gray-800 dark:bg-gray-900'
      >
        <div className='mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1fr_1fr_1.2fr] lg:px-8'>
          <section aria-labelledby='resource_menu_read'>
            <h2 id='resource_menu_read' className={HEADING}>
              {menu.read}
            </h2>
            <ul className='mt-3 space-y-2'>
              {filled.map((category) => (
                <li key={category}>
                  <Link to={`${resourcesPath(language)}?type=${category}`} className={ITEM}>
                    {categories[category]}
                    <span className={HINT}>{categoryHints[category]}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to={resourcesPath(language)}
                  className={`${ITEM} inline-flex items-center gap-1.5`}
                >
                  {list.viewAll}
                  <ArrowRight aria-hidden='true' className='h-4 w-4' />
                </Link>
              </li>
            </ul>
          </section>
          <section aria-labelledby='resource_menu_tools'>
            <h2 id='resource_menu_tools' className={HEADING}>
              {menu.tools}
            </h2>
            <ul className='mt-3 space-y-2'>
              <li>
                <a href='/signup' className={ITEM}>
                  {menu.quote}
                  <span className={HINT}>{menu.quoteHint}</span>
                </a>
              </li>
              <li>
                <a href='/guide' className={ITEM}>
                  {menu.guide}
                  <span className={HINT}>{menu.guideHint}</span>
                </a>
              </li>
              {/* The header has no room for it on a phone. */}
              <li className='sm:hidden'>
                <a href='/login' className={ITEM}>
                  {nav.login}
                </a>
              </li>
            </ul>
          </section>
          {latest && (
            <section
              aria-labelledby='resource_menu_latest'
              className='sm:col-span-2 lg:col-span-1 lg:border-l lg:border-gray-200 lg:pl-8 lg:dark:border-gray-800'
            >
              <h2 id='resource_menu_latest' className={HEADING}>
                {menu.latest}
              </h2>
              <Link
                to={resourcesPath(language, latest.slug)}
                className={`${ITEM} mt-3 flex items-start gap-4 break-keep lg:block`}
              >
                {latest.cover && (
                  <ArticlePhoto
                    src={latest.cover}
                    alt=''
                    sizes='(min-width: 1024px) 26rem, 10rem'
                    className='aspect-video h-auto w-28 shrink-0 rounded-lg object-cover sm:w-40 lg:mb-3 lg:w-full lg:rounded-xl'
                  />
                )}
                <span>
                  {latest.title}
                  <span className={`${HINT} mt-1 line-clamp-2`}>{latest.summary}</span>
                </span>
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
