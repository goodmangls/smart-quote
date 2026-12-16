/**
 * BridgeLogis — Dynamic sitemap.xml endpoint
 * Path: GET /sitemap.xml  (rewritten to /api/sitemap by vercel.json)
 *
 * Phase 1.5 SEO infrastructure — Phase 1 audit found that requesting
 * /sitemap.xml returned the SPA index.html (HTML), so Google ignored it.
 *
 * Articles come from content/resources/*.md, read from disk at request time.
 * vercel.json `functions.includeFiles` puts that folder in this function's
 * bundle. This file stays free of project imports: CI also runs a copy of it
 * from outside the repo to diff the URLs against main.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const SITE = 'https://bridgelogis.com';

interface UrlEntry {
  loc: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: number;
  lastmod?: string;
  hreflang?: Record<string, string>;
}

// Only publicly reachable pages belong here.
//
// /quote was listed at priority 0.9 but sits behind ProtectedRoute: an
// unauthenticated crawler is redirected to /login (verified against production
// 2026-08-26). Asking Google to index a URL that answers with a login form
// spends crawl budget and puts a dead entry in the index.
//
// `lastmod` is deliberately omitted. It used to default to `new Date()`, so
// every fetch of this sitemap claimed all pages had changed today — a signal
// Google learns to distrust. Set a real date per entry when a page actually
// changes; no lastmod is better than a false one.
const STATIC_PAGES: UrlEntry[] = [
  { loc: '/',      changefreq: 'weekly',  priority: 1.0 },
  { loc: '/guide', changefreq: 'monthly', priority: 0.6 },
];

// Korean articles sit at /resources, their English translations at /resources/en.
const RESOURCE_SECTIONS = [
  { path: '/resources', folder: ['content', 'resources'] },
  { path: '/resources/en', folder: ['content', 'resources', 'en'] },
];

/** Reads slug and date by the same line rules as src/features/resources/parseResource.ts,
 *  which has already validated the file at build time. sitemap.test.ts compares the two. */
function readArticle(raw: string): { slug: string; date: string } {
  const frontmatter = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
  const fields = Object.fromEntries(
    frontmatter.split('\n').map((line) => {
      const separator = line.indexOf(':');
      const value = line.slice(separator + 1).trim();
      return [line.slice(0, separator).trim(), value.replace(/^(["'])(.*)\1$/, '$2')];
    }),
  );
  const { slug = '', date = '' } = fields;
  if (!/^[a-z0-9-]+$/.test(slug) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('slug or date missing');
  }
  return { slug, date };
}

/** A list page plus one entry per article, with its real publication date.
 *  An article that cannot be read is left out and logged; the rest of the
 *  sitemap is still served. */
function resourceEntries({ path, folder }: (typeof RESOURCE_SECTIONS)[number]): UrlEntry[] {
  const list: UrlEntry = { loc: path, changefreq: 'weekly', priority: 0.8 };
  try {
    const dir = join(process.cwd(), ...folder);
    const articles = readdirSync(dir)
      .filter((file) => file.endsWith('.md'))
      .flatMap((file) => {
        try {
          return [readArticle(readFileSync(join(dir, file), 'utf-8'))];
        } catch (error) {
          console.error(`sitemap: left out ${file}`, error);
          return [];
        }
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    return [
      { ...list, lastmod: articles[0]?.date },
      ...articles.map(({ slug, date }): UrlEntry => ({
        loc: `${path}/${slug}`,
        changefreq: 'monthly',
        priority: 0.7,
        lastmod: date,
      })),
    ];
  } catch (error) {
    console.error('sitemap: could not read ' + folder.join('/'), error);
    return [list];
  }
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrlNode(entry: UrlEntry): string {
  const lines = [
    '  <url>',
    `    <loc>${escapeXml(SITE + entry.loc)}</loc>`,
  ];
  // Emitted only when an entry carries a real date. Stamping "today" on every
  // request made the whole sitemap look freshly edited on every crawl.
  if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
  lines.push(
    `    <changefreq>${entry.changefreq}</changefreq>`,
    `    <priority>${entry.priority.toFixed(1)}</priority>`,
  );
  if (entry.hreflang) {
    Object.entries(entry.hreflang).forEach(([lang, href]) => {
      lines.push(
        `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(href)}" />`,
      );
    });
  }
  lines.push('  </url>');
  return lines.join('\n');
}

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const allEntries: UrlEntry[] = [...STATIC_PAGES, ...RESOURCE_SECTIONS.flatMap(resourceEntries)];

    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n' +
      '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
      allEntries.map((e) => buildUrlNode(e)).join('\n') +
      '\n</urlset>\n';

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600, must-revalidate');
    res.setHeader('X-Robots-Tag', 'noindex'); // sitemap itself shouldn't be indexed
    return res.status(200).send(xml);
  } catch {
    // Fail soft — minimum valid sitemap rather than 500
    const fallback = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc></url>
</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.status(200).send(fallback);
  }
}
