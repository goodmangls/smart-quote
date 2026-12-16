import { useEffect } from 'react';
import { metaTags, PAGE_JSON_LD_ID, type PageHead } from './head';

function append(tag: string, attributes: Record<string, string>): HTMLElement {
  const element = document.createElement(tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
  return document.head.appendChild(element);
}

function applyToDocument(head: PageHead) {
  document.title = head.title;
  // Present only on some pages, so the last page's must go first.
  document.head
    .querySelectorAll(
      `meta[name="robots"], link[rel="alternate"][hreflang], script[id="${PAGE_JSON_LD_ID}"]`,
    )
    .forEach((element) => element.remove());

  for (const [attribute, key, content] of metaTags(head)) {
    const existing = document.head.querySelector(`meta[${attribute}="${key}"]`);
    if (existing) existing.setAttribute('content', content);
    else append('meta', { [attribute]: key, content });
  }
  for (const [hreflang, href] of Object.entries(head.alternates ?? {})) {
    append('link', { rel: 'alternate', hreflang, href });
  }
  if (head.jsonLd) {
    append('script', { type: 'application/ld+json', id: PAGE_JSON_LD_ID }).textContent =
      JSON.stringify(head.jsonLd);
  }
}

/** Keeps the head in step when moving between resource pages. The first page
 *  already has these tags in its static HTML (scripts/prerender.tsx); <html lang>
 *  and the canonical link are kept by LanguageContext and CanonicalLink. Nothing
 *  is restored on unmount: leaving /resources is always a full page load. */
export function useDocumentHead(head: PageHead) {
  // Callers build a new object on every render; only its content matters.
  const serialized = JSON.stringify(head);
  useEffect(() => applyToDocument(JSON.parse(serialized) as PageHead), [serialized]);
}
