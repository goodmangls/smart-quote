import fs from 'node:fs';
import path from 'node:path';
import { applyHead, replaceOnce } from '../prerenderHead';
import { articleHead } from '../../src/features/resources/head';

const template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
const resource = {
  title: '운임 "$& 5" <급등>',
  slug: 'post',
  date: '2026-12-15',
  category: 'air' as const,
  summary: 'a </script><b> & c',
  body: '',
};

describe('replaceOnce', () => {
  it('throws when the pattern is missing or ambiguous', () => {
    expect(() => replaceOnce('<p></p>', /<title>/, 'x')).toThrow(/found 0/);
    expect(() => replaceOnce('<p><p>', /<p>/, 'x')).toThrow(/found 2/);
  });

  it('inserts `$` patterns literally', () => {
    expect(replaceOnce('[x]', /x/, '$& $1')).toBe('[$& $1]');
  });
});

describe('applyHead', () => {
  const document = new DOMParser().parseFromString(
    applyHead(template, articleHead(resource, 'ko')),
    'text/html',
  );
  const content = (selector: string) => document.querySelector(selector)?.getAttribute('content');

  it('escapes article text and leaves nothing from the landing page', () => {
    expect(document.title).toBe('운임 "$& 5" <급등> | BridgeLogis');
    expect(content('meta[property="og:title"]')).toBe(document.title);
    expect(content('meta[name="twitter:title"]')).toBe(document.title);
    for (const key of [
      'name="description"',
      'property="og:description"',
      'name="twitter:description"',
    ]) {
      expect(content(`meta[${key}]`)).toBe(resource.summary);
    }
  });

  it('adds one parseable Article that cannot close its own script tag', () => {
    const articles = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((script) => JSON.parse(script.textContent ?? ''))
      .filter((data) => data['@type'] === 'Article');
    expect(articles).toHaveLength(1);
    expect(articles[0].description).toBe(resource.summary);
  });
});
