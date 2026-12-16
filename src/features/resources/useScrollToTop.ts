import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Link state for links that only change what the current view shows. */
export const KEEP_SCROLL = { keepScroll: true };

/** Starts a page at its top when a link leads to it. Not on a first visit, where
 *  the reader may already have scrolled the static HTML, nor on back and forward
 *  or #section links, whose position the browser handles. */
export function useScrollToTop() {
  const { key, state } = useLocation();
  const navigation = useNavigationType();
  const keep = (state as Partial<typeof KEEP_SCROLL> | null)?.keepScroll === true;
  useEffect(() => {
    if (navigation !== 'POP' && !keep) window.scrollTo(0, 0);
  }, [key, navigation, keep]);
}
