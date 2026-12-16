import { metaTags, PAGE_JSON_LD_ID, type PageHead } from '../src/features/resources/head';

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

/** Tags index.html already has. Any other tag is added. */
const IN_TEMPLATE = new Set([
  'description',
  'og:title',
  'og:description',
  'og:type',
  'og:url',
  'twitter:title',
  'twitter:description',
]);

/** Rewrites the template's landing-page head for one resource page. */
export function applyHead(template: string, head: PageHead): string {
  const metas = metaTags(head).map(([attribute, key, content]) => ({
    key,
    pattern: new RegExp(`<meta ${attribute}="${key}" content="[^"]*" />`),
    html: `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`,
  }));

  const replaced: [RegExp, string][] = [
    [/<html lang="[^"]*">/, `<html lang="${head.language}">`],
    [/<title>[^<]*<\/title>/, `<title>${escapeAttribute(head.title)}</title>`],
    [/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${head.canonical}" />`],
    ...metas
      .filter(({ key }) => IN_TEMPLATE.has(key))
      .map(({ pattern, html }): [RegExp, string] => [pattern, html]),
  ];

  const added = [
    // The font files come from here; connecting early saves a round trip.
    '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />',
    ...metas.filter(({ key }) => !IN_TEMPLATE.has(key)).map(({ html }) => html),
    ...Object.entries(head.alternates ?? {}).map(
      ([language, url]) => `<link rel="alternate" hreflang="${language}" href="${url}" />`,
    ),
    ...(head.jsonLd
      ? [
          `<script type="application/ld+json" id="${PAGE_JSON_LD_ID}">${JSON.stringify(head.jsonLd).replace(/</g, '\\u003c')}</script>`,
        ]
      : []),
  ];

  const html = replaced.reduce(
    (page, [pattern, value]) => replaceOnce(page, pattern, value),
    template,
  );
  return replaceOnce(html, /<\/head>/, `    ${added.join('\n    ')}\n  </head>`);
}
