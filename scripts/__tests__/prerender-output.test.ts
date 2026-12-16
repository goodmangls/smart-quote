import fs from 'node:fs';
import path from 'node:path';
import { RESOURCES } from '../../src/features/resources/resources';

/**
 * Guards the prerender OUTPUT, not the script.
 *
 * The failure this exists for: LandingPage and UserGuidePage are `React.lazy`
 * inside App, and `renderToString` emits the <Suspense> fallback instead of
 * resolving them. That ships a spinner as the crawler-visible content while
 * tsc, lint, vitest, build and the SEO CI checks all stay green — the HTML is
 * valid and non-empty. Only asserting on real page text catches it.
 *
 * Skipped when dist/ is absent so `vitest run` works without a prior build;
 * CI runs build before tests, so the assertions execute there.
 */
const dist = path.resolve(process.cwd(), 'dist');
const built = fs.existsSync(path.join(dist, 'index.html'));

const read = (f: string) => fs.readFileSync(path.join(dist, f), 'utf-8');
const visibleText = (html: string) => {
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1] ?? '';
  return body
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

describe.skipIf(!built)('prerendered output', () => {
  it('gives a non-rendering crawler real text on the landing page', () => {
    const text = visibleText(read('index.html'));

    expect(text).toContain('Global Freight Networks');
    expect(text.length).toBeGreaterThan(500);
  });

  it('gives a non-rendering crawler real text on the guide', () => {
    const text = visibleText(read('guide.html'));

    expect(text).toContain('User Guide');
    expect(text.length).toBeGreaterThan(2000);
  });

  // The spinner is what a Suspense fallback renders. If it is the whole body,
  // the prerender silently degraded back to shipping a shell.
  it('does not ship a loading fallback as the page body', () => {
    for (const file of ['index.html', 'guide.html']) {
      expect(visibleText(read(file)).length).toBeGreaterThan(200);
    }
  });

  it('keeps each page self-canonical', () => {
    expect(read('index.html')).toContain('href="https://bridgelogis.com"');
    expect(read('guide.html')).toContain('href="https://bridgelogis.com/guide"');
  });

  // /guide must be served from guide.html. Without an explicit rewrite ahead of
  // the SPA catch-all, Vercel would answer /guide with index.html — putting the
  // LANDING prerender on the guide URL, which is worse than the empty shell.
  it('routes /guide to guide.html ahead of the SPA catch-all', () => {
    const vercel = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8'),
    ) as { rewrites: { source: string; destination: string }[] };

    const guide = vercel.rewrites.findIndex((r) => r.source === '/guide');
    const catchAll = vercel.rewrites.findIndex((r) => r.destination === '/index.html');

    expect(guide).toBeGreaterThanOrEqual(0);
    expect(vercel.rewrites[guide].destination).toBe('/guide.html');
    expect(guide).toBeLessThan(catchAll);
  });

  const articles = RESOURCES.ko.map(({ slug }) => ({
    slug,
    path: `resources/${slug}`,
    lang: 'ko',
  }));
  const translations = RESOURCES.en.map(({ slug }) => ({
    slug,
    path: `resources/en/${slug}`,
    lang: 'en',
  }));

  it('writes one page per article plus the list and the 404 page', () => {
    const pages = (folder: string) =>
      fs.readdirSync(path.join(dist, folder)).filter((file) => file.endsWith('.html'));
    expect(pages('resources').sort()).toEqual(
      ['en.html', ...articles.map(({ slug }) => `${slug}.html`)].sort(),
    );
    expect(pages('resources/en').sort()).toEqual(
      translations.map(({ slug }) => `${slug}.html`).sort(),
    );
    expect(visibleText(read('resources/en.html'))).toContain('Logistics resources');
    expect(visibleText(read('resources.html'))).toContain('유럽행은 오르고 미주행은 내리는');
    expect(read('404.html')).toContain('<meta name="robots" content="noindex" />');
    // One file answers for both languages, also where JavaScript does not run.
    expect(visibleText(read('404.html'))).toContain('페이지를 찾을 수 없습니다');
    expect(visibleText(read('404.html'))).toContain('Page not found');
    expect(read('404.html')).toContain('href="/resources/en"');
  });

  // A failed head replacement would share every article as the landing page.
  it.each([...articles, ...translations])('$path carries its own head exactly once', (article) => {
    const html = read(`${article.path}.html`);
    const page = new DOMParser().parseFromString(html, 'text/html');
    const url = `https://bridgelogis.com/${article.path}`;
    const only = (selector: string) => {
      const found = page.querySelectorAll(selector);
      expect(found, selector).toHaveLength(1);
      return found[0];
    };

    const heading = page.querySelector('h1')?.textContent ?? '';
    expect(heading).not.toBe('');
    expect(only('title').textContent).toContain(heading);
    for (const tag of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
      expect(only(tag).getAttribute('content')).toContain(heading);
    }
    expect(only('link[rel="canonical"]').getAttribute('href')).toBe(url);
    expect(only('meta[property="og:url"]').getAttribute('content')).toBe(url);
    expect(only('meta[property="og:type"]').getAttribute('content')).toBe('article');
    expect(only('meta[property="og:image"]').getAttribute('content')).toMatch(/^https:/);
    expect(page.documentElement.lang).toBe(article.lang);
    if (translations.some(({ slug }) => slug === article.slug)) {
      const alternate = (lang: string) =>
        only(`link[rel="alternate"][hreflang="${lang}"]`).getAttribute('href');
      expect(alternate('ko')).toBe(`https://bridgelogis.com/resources/${article.slug}`);
      expect(alternate('en')).toBe(`https://bridgelogis.com/resources/en/${article.slug}`);
    }
    expect(visibleText(html).length).toBeGreaterThan(1000);
  });
});

describe('resource routing in vercel.json', () => {
  const vercel = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8'),
  ) as {
    functions: Record<string, { includeFiles: string }>;
    redirects: { source: string; destination: string; permanent: boolean }[];
    rewrites: { source: string; destination: string }[];
  };

  // Otherwise an unknown article answers 200 with the landing page.
  it('keeps /resources out of the SPA catch-all so unknown articles are 404', () => {
    const catchAll = vercel.rewrites.find((r) => r.destination === '/index.html');
    const pattern = new RegExp(`^${catchAll?.source}$`);

    expect('/resources/no-such-article').not.toMatch(pattern);
    expect('/resources/no-such-article.html').not.toMatch(pattern);
    expect('/quote').toMatch(pattern);
    expect('/admin').toMatch(pattern);
  });

  it('serves the prerendered files and redirects the old /insights URLs', () => {
    expect(vercel.rewrites).toContainEqual({
      source: '/resources',
      destination: '/resources.html',
    });
    expect(vercel.redirects).toContainEqual({
      source: '/insights/:path*',
      destination: '/resources',
      permanent: true,
    });
  });

  it('serves and cleans the English article addresses', () => {
    expect(vercel.rewrites).toContainEqual({
      source: '/resources/en/:slug([a-z0-9-]+)',
      destination: '/resources/en/:slug.html',
    });
    expect(vercel.redirects).toContainEqual({
      source: '/resources/en/:slug([a-z0-9-]+).html',
      destination: '/resources/en/:slug',
      permanent: true,
    });
  });

  // The static file answers 200 on its own, but the app has no route for it and
  // would replace the article with the not-found page.
  it('redirects the .html addresses to the clean ones', () => {
    expect(vercel.redirects).toContainEqual({
      source: '/resources.html',
      destination: '/resources',
      permanent: true,
    });
    expect(vercel.redirects).toContainEqual({
      source: '/resources/:slug([a-z0-9-]+).html',
      destination: '/resources/:slug',
      permanent: true,
    });
  });

  it('bundles the articles with the sitemap function', () => {
    expect(vercel.functions['api/sitemap.ts'].includeFiles).toBe('content/resources/**');
  });
});
