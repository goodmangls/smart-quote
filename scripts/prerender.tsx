/**
 * Build-time prerender for the public routes: /, /guide and everything under
 * /resources (one HTML file per article in content/resources).
 *
 * Why: the app is a client-rendered SPA, so the HTML every crawler receives is
 * `<div id="root"></div>` — zero visible text. Verified 2026-08-27:
 * `site:bridgelogis.com` on Naver returns "검색결과가 없습니다", and AI crawlers
 * that do not execute JavaScript see nothing at all, despite robots.txt
 * explicitly inviting them.
 *
 * ⚠️ Deliberately NOT rendering <App/>. LandingPage and UserGuidePage are
 * `React.lazy` there, and `renderToString` does not resolve lazy boundaries —
 * it emits the <Suspense> fallback, i.e. the loading spinner. That would
 * produce valid, non-empty HTML containing no content, and every gate (tsc,
 * lint, vitest, build, the SEO CI checks) would still pass. So the pages are
 * imported statically here and rendered without the router/auth shell.
 *
 * ⚠️ The app mounts with `createRoot`, not `hydrateRoot`, so React discards
 * this markup and re-renders on mount. That is intentional: no hydration
 * mismatch is possible, and the snapshot exists purely so crawlers (and the
 * first paint) have real content.
 */
import { renderToString } from 'react-dom/server';
// react-router-dom 7 exports StaticRouter from the main entry; the old
// `react-router-dom/server` subpath no longer resolves.
import { Route, Routes, StaticRouter } from 'react-router-dom';
import fs from 'node:fs';
import path from 'node:path';

import { ThemeProvider } from '../src/contexts/ThemeContext';
import { FixedLanguage, LanguageProvider } from '../src/contexts/LanguageContext';
import { AuthProvider } from '../src/contexts/AuthContext';
import { LandingPage } from '../src/pages/LandingPage';
import UserGuidePage from '../src/pages/UserGuidePage';
import { ResourceArticlePage } from '../src/pages/ResourceArticlePage';
import { ResourceNotFoundPage } from '../src/pages/ResourceNotFoundPage';
import { ResourcesPage } from '../src/pages/ResourcesPage';
import {
  articleHead,
  LIST_HEAD,
  NOT_FOUND_HEAD,
  type PageHead,
} from '../src/features/resources/head';
import { RESOURCES } from '../src/features/resources/resources';
import { canonicalFor } from '../src/lib/canonical';
import { applyHead, replaceOnce } from './prerenderHead';

interface Target {
  route: string;
  /** File written under dist/. Vercel serves /guide from guide.html. */
  outFile: string;
  element: React.ReactElement;
  /** A phrase that must appear in the output. If it does not, the render
   *  silently produced a shell and the build must fail. */
  expect: string;
  /** Page-specific head. Without it the page keeps index.html's, apart from the
   *  canonical. */
  head?: PageHead;
}

const korean = (page: React.ReactElement) => <FixedLanguage language='ko'>{page}</FixedLanguage>;

const TARGETS: Target[] = [
  {
    route: '/',
    outFile: 'index.html',
    element: <LandingPage />,
    expect: 'Global Freight Networks',
  },
  { route: '/guide', outFile: 'guide.html', element: <UserGuidePage />, expect: 'User Guide' },
  {
    route: '/resources',
    outFile: 'resources.html',
    element: korean(<ResourcesPage />),
    expect: '물류 리소스',
    head: LIST_HEAD,
  },
  ...RESOURCES.map((resource) => ({
    route: `/resources/${resource.slug}`,
    outFile: `resources/${resource.slug}.html`,
    element: korean(
      <Routes>
        <Route path='/resources/:slug' element={<ResourceArticlePage />} />
      </Routes>,
    ),
    // Only the article page renders this; the not-found page would not.
    expect: '<article',
    head: articleHead(resource),
  })),
  {
    // Vercel serves 404.html, with a 404 status, when nothing else matches. Only
    // paths excluded from the SPA catch-all get here, e.g. an unknown article.
    route: '/resources/404',
    outFile: '404.html',
    element: korean(<ResourceNotFoundPage />),
    expect: '페이지를 찾을 수 없습니다',
    head: NOT_FOUND_HEAD,
  },
];

function renderRoute(target: Target): string {
  return renderToString(
    <StaticRouter location={target.route}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>{target.element}</AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </StaticRouter>,
  );
}

function main() {
  const dist = path.resolve(process.cwd(), 'dist');
  const templatePath = path.join(dist, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf-8');

  if (!template.includes('<div id="root"></div>')) {
    throw new Error('prerender: dist/index.html no longer contains the empty root div');
  }

  for (const target of TARGETS) {
    const html = renderRoute(target);

    // The whole point of this step. An empty or fallback-only render must stop
    // the build rather than ship a shell that looks fine to every other check.
    if (!html.includes(target.expect)) {
      throw new Error(
        `prerender: ${target.route} rendered without "${target.expect}" ` +
          `(${html.length} bytes). Did the page become React.lazy again?`,
      );
    }

    const shell = target.head
      ? applyHead(template, target.head)
      : replaceOnce(
          template,
          /<link rel="canonical" href="[^"]*" \/>/,
          `<link rel="canonical" href="${canonicalFor(target.route)}" />`,
        );
    const page = replaceOnce(shell, /<div id="root"><\/div>/, `<div id="root">${html}</div>`);

    const outPath = path.join(dist, target.outFile);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, page, 'utf-8');
    console.log(`prerender: ${target.route} → dist/${target.outFile} (+${html.length} bytes)`);
  }
}

main();
