import React, { useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import { GLOSSARY } from '../glossary';
import { useResourceLanguage } from '../language';
import { RESOURCE_TEXT } from '../text';

// Underscore, because article heading anchors only have letters, digits and hyphens.
const panelId = (id: string) => `glossary_${id}`;

const PANEL_WIDTH = 320;
/** Enough for the longest explanation on a narrow phone. */
const PANEL_HEIGHT = 200;
const MARGIN = 16;
const GAP = 8;

/** The part of the window the reader sees, which is smaller after pinch zoom.
 *  Same coordinates as getBoundingClientRect. */
function visibleArea() {
  const { clientWidth, clientHeight } = document.documentElement;
  const view = window.visualViewport;
  if (!view || view.scale <= 1) {
    return { left: 0, top: 0, right: clientWidth, bottom: clientHeight, scale: 1 };
  }
  const { offsetLeft: left, offsetTop: top, width, height, scale } = view;
  return { left, top, right: left + width, bottom: top + height, scale };
}

/** Puts the panel under the term, or above it when there is too little room
 *  below and more above. On a low screen it shrinks to that room and scrolls.
 *  Page coordinates, so it moves along with the text. */
function placePanel(button: HTMLElement, panel: HTMLElement) {
  const term = button.getBoundingClientRect();
  const view = visibleArea();
  const margin = MARGIN / view.scale;
  const width = Math.min(PANEL_WIDTH, view.right - view.left - 2 * margin);
  const left = Math.max(view.left + margin, Math.min(term.left, view.right - margin - width));
  const roomBelow = view.bottom - term.bottom - 2 * GAP;
  const roomAbove = term.top - view.top - 2 * GAP;
  const above = roomBelow < PANEL_HEIGHT && roomAbove > roomBelow;
  const top = above ? term.top - GAP : term.bottom + GAP;
  Object.assign(panel.style, {
    width: `${width}px`,
    maxHeight: `${above ? roomAbove : roomBelow}px`,
    left: `${left + window.scrollX}px`,
    top: `${top + window.scrollY}px`,
    transform: above ? 'translateY(-100%)' : 'none',
  });
}

const neverChanges = () => () => {};

/** False in browsers without the Popover API (Safari before 17), and in the
 *  static HTML, where a click would open the panel before it can be placed. */
const useCanOpenPanels = () =>
  useSyncExternalStore(
    neverChanges,
    () => 'popover' in HTMLElement.prototype,
    () => false,
  );

/** A term in the text. The browser opens and closes the panel (Popover API):
 *  one at a time, above everything else, closed by Escape or a click outside.
 *  Plain text where that is not possible. */
export const GlossaryTerm: React.FC<{ id: string; children?: React.ReactNode }> = ({
  id,
  children,
}) => {
  if (!useCanOpenPanels()) return <>{children}</>;
  return (
    <button
      type='button'
      popoverTarget={panelId(id)}
      aria-haspopup='dialog'
      // Runs before the browser opens the panel, so it never shows in the wrong place.
      onClick={({ currentTarget }) => {
        const panel = document.getElementById(panelId(id));
        if (panel) placePanel(currentTarget, panel);
      }}
      className='inline cursor-help rounded-sm text-left font-[inherit] underline decoration-brand-blue-500 decoration-dotted decoration-2 underline-offset-4 hover:text-brand-blue-600 hover:decoration-solid dark:decoration-brand-blue-300 dark:hover:text-brand-blue-300'
    >
      {children}
    </button>
  );
};

/** The explanation of one term. Hidden until opened, also in browsers without
 *  the Popover API, which ignore the `:popover-open` rule. */
export const GlossaryPanel: React.FC<{ id: string }> = ({ id }) => {
  const language = useResourceLanguage();
  const entry = GLOSSARY.find((item) => item.id === id)?.[language];
  if (!entry) return null;
  return (
    <div
      id={panelId(id)}
      popover='auto'
      role='dialog'
      aria-labelledby={`${panelId(id)}_term`}
      aria-describedby={`${panelId(id)}_text`}
      tabIndex={-1}
      // Moves screen readers to the explanation. Escape brings the reader back.
      onToggle={(event) => {
        if (event.newState === 'open') event.currentTarget.focus({ preventScroll: true });
      }}
      className='absolute inset-auto m-0 hidden overflow-y-auto overscroll-contain rounded-xl border border-gray-200 bg-white p-4 text-sm leading-relaxed text-gray-700 shadow-lg focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 [&:popover-open]:block'
    >
      <p
        id={`${panelId(id)}_term`}
        className='pr-9 text-base font-semibold text-gray-900 dark:text-white'
      >
        {entry.term}
      </p>
      <p id={`${panelId(id)}_text`} className='mt-1 break-keep'>
        {entry.text}
      </p>
      <button
        type='button'
        popoverTarget={panelId(id)}
        popoverTargetAction='hide'
        aria-label={RESOURCE_TEXT[language].article.close}
        className='absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center rounded-xl text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
      >
        <X aria-hidden='true' className='h-4 w-4' />
      </button>
    </div>
  );
};
