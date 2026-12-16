import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { buildResources } from '../src/features/resources/parseResource';
import { RESOURCES } from '../src/features/resources/resources';
import handler from './sitemap';

/**
 * The 2026-08-26 SEO audit found two problems here, both verified against
 * production:
 *   1. /quote was advertised at priority 0.9, but it sits behind ProtectedRoute
 *      and answers an unauthenticated crawler with a redirect to /login.
 *   2. Every entry carried `lastmod = today`, regenerated per request, so the
 *      whole sitemap claimed to have changed on every single crawl.
 * These pin both so neither can quietly come back.
 */
function invoke() {
  const headers: Record<string, string> = {};
  let body = '';
  let status = 0;

  const res = {
    setHeader: (k: string, v: string) => {
      headers[k] = v;
    },
    status: (code: number) => {
      status = code;
      return res;
    },
    send: (payload: string) => {
      body = payload;
      return res;
    },
  } as unknown as VercelResponse;

  return handler({} as VercelRequest, res).then(() => ({ headers, body, status }));
}

describe('GET /sitemap.xml', () => {
  it('serves valid XML with a 200', async () => {
    const { status, body, headers } = await invoke();

    expect(status).toBe(200);
    expect(body.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(body).toContain('</urlset>');
    expect(headers['Content-Type']).toMatch(/application\/xml/);
  });

  it('lists the public pages', async () => {
    const { body } = await invoke();

    expect(body).toContain('<loc>https://bridgelogis.com/</loc>');
    expect(body).toContain('<loc>https://bridgelogis.com/guide</loc>');
  });

  // The load-bearing assertion. /quote redirects an unauthenticated crawler to
  // /login, so advertising it spends crawl budget on a dead index entry.
  it('does not advertise auth-gated routes', async () => {
    const { body } = await invoke();

    for (const gated of ['/quote', '/admin', '/dashboard', '/schedule', '/login', '/signup']) {
      expect(body).not.toContain(`<loc>https://bridgelogis.com${gated}</loc>`);
    }
  });

  // A lastmod that is always "today" is a freshness claim the site cannot back,
  // and Google learns to discount it. Only articles have a real date.
  it('dates the articles and nothing else', async () => {
    const { body } = await invoke();
    const entries = body.split('<url>').slice(1);
    const entry = (loc: string) => entries.find((e) => e.includes(`<loc>${loc}</loc>`));

    expect(entry('https://bridgelogis.com/')).not.toContain('<lastmod>');
    expect(entry('https://bridgelogis.com/guide')).not.toContain('<lastmod>');
    for (const [list, articles] of [
      ['https://bridgelogis.com/resources', RESOURCES.ko],
      ['https://bridgelogis.com/resources/en', RESOURCES.en],
    ] as const) {
      for (const { slug, date } of articles) {
        expect(entry(`${list}/${slug}`)).toContain(`<lastmod>${date}</lastmod>`);
      }
      expect(entry(list)).toContain(`<lastmod>${articles[0].date}</lastmod>`);
    }
  });

  it('still serves the other pages when the articles cannot be read', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue('/nonexistent');
    const { status, body } = await invoke();
    cwd.mockRestore();

    expect(status).toBe(200);
    expect(body).toContain('<loc>https://bridgelogis.com/guide</loc>');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  describe('with other article files', () => {
    const frontmatter = (slug: string, date: string) =>
      `title: "T"\n${slug}\n${date}\ncategory: ocean\nsummary: "S"`;
    const valid = {
      'plain.md': `---\n${frontmatter('slug: plain', 'date: 2026-01-01')}\n---\nBody\n`,
      'spaced.md': `---\n${frontmatter('slug : "spaced"', 'date : 2026-01-02')}\n---\nBody\n`,
      'indented.md': `---\n${frontmatter("  slug: 'indented'", '  date: 2026-01-03')}\n---\nBody\n`,
      'crlf.md': `---\n${frontmatter('slug: crlf', 'date: 2026-01-04')}\n---\nBody\n`.replace(
        /\n/g,
        '\r\n',
      ),
    };

    async function invokeWith(files: Record<string, string>) {
      const root = mkdtempSync(join(tmpdir(), 'sitemap-'));
      const dir = join(root, 'content', 'resources');
      mkdirSync(dir, { recursive: true });
      Object.entries(files).forEach(([name, raw]) => writeFileSync(join(dir, name), raw));
      const cwd = vi.spyOn(process, 'cwd').mockReturnValue(root);
      try {
        return await invoke();
      } finally {
        cwd.mockRestore();
        rmSync(root, { recursive: true });
      }
    }

    // The function cannot import parseResource, so this pins the two readers
    // together: whatever the build publishes has to be in the sitemap.
    it('lists every article the build accepts', async () => {
      const { body } = await invokeWith(valid);

      for (const { slug, date } of buildResources(valid)) {
        expect(body).toContain(
          `<loc>https://bridgelogis.com/resources/${slug}</loc>\n    <lastmod>${date}</lastmod>`,
        );
      }
    });

    it('drops only the article it cannot read', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      const { body } = await invokeWith({ ...valid, 'broken.md': 'no frontmatter' });

      expect(body).toContain('<loc>https://bridgelogis.com/resources/plain</loc>');
      expect(log).toHaveBeenCalledWith(expect.stringContaining('broken.md'), expect.anything());
      log.mockRestore();
    });
  });

  it('keeps the sitemap itself out of the index', async () => {
    const { headers } = await invoke();

    expect(headers['X-Robots-Tag']).toBe('noindex');
  });
});
