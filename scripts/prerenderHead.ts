import type { PageHead } from '../src/features/resources/head';

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces exactly one match. `String.replace` returns the input untouched on a
 *  miss, which would ship an article carrying the landing page's title and share
 *  text with every check still green — so a miss stops the build. */
export function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  const matches = html.match(new RegExp(pattern.source, 'g'))?.length ?? 0;
  if (matches !== 1) {
    throw new Error(`prerender: expected one match for ${pattern}, found ${matches}`);
  }
  // Function form: article text may contain `$`, which is special in a string.
  return html.replace(pattern, () => replacement);
}

/** Rewrites the template's landing-page head for one resource page. */
export function applyHead(template: string, head: PageHead): string {
  const title = escapeAttribute(head.title);
  const description = escapeAttribute(head.description);
  const meta = (attribute: 'name' | 'property', key: string, content: string) =>
    `<meta ${attribute}="${key}" content="${content}" />`;
  const metaPattern = (attribute: 'name' | 'property', key: string) =>
    new RegExp(`<meta ${attribute}="${key}" content="[^"]*" />`);

  const replaced: [RegExp, string][] = [
    [/<html lang="[^"]*">/, `<html lang="${head.language}">`],
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${head.canonical}" />`],
    [metaPattern('name', 'description'), meta('name', 'description', description)],
    [metaPattern('property', 'og:title'), meta('property', 'og:title', title)],
    [metaPattern('property', 'og:description'), meta('property', 'og:description', description)],
    [metaPattern('property', 'og:type'), meta('property', 'og:type', head.ogType)],
    [metaPattern('property', 'og:url'), meta('property', 'og:url', head.canonical)],
    [metaPattern('name', 'twitter:title'), meta('name', 'twitter:title', title)],
    [metaPattern('name', 'twitter:description'), meta('name', 'twitter:description', description)],
  ];

  const added = [
    // The font files come from here; connecting early saves a round trip.
    '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />',
    meta('property', 'og:locale', head.language === 'ko' ? 'ko_KR' : 'en_US'),
    meta('property', 'og:image', head.image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:image', head.image),
    ...Object.entries(head.alternates ?? {}).map(
      ([language, url]) => `<link rel="alternate" hreflang="${language}" href="${url}" />`,
    ),
    ...(head.noindex ? [meta('name', 'robots', 'noindex')] : []),
    ...(head.jsonLd
      ? [
          `<script type="application/ld+json">${JSON.stringify(head.jsonLd).replace(/</g, '\\u003c')}</script>`,
        ]
      : []),
  ];

  const html = replaced.reduce(
    (page, [pattern, value]) => replaceOnce(page, pattern, value),
    template,
  );
  return replaceOnce(html, /<\/head>/, `    ${added.join('\n    ')}\n  </head>`);
}
