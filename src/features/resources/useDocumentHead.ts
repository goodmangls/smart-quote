import { useEffect } from 'react';
import type { PageHead } from './head';

/** Title and description when moving between resource pages. Crawlers and link
 *  previews read the prerendered HTML instead (scripts/prerender.tsx). Nothing is
 *  restored on unmount: leaving /resources is always a full page load. */
export function useDocumentHead({ title, description }: PageHead) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
