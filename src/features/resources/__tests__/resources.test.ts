import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseCategory } from '../categories';
import { sectionHeadings } from '../headings';
import { preloadResourcePage } from '../pages';
import { buildResources, parseResource } from '../parseResource';
import { filterResources, findResource, formatDate, readingMinutes, RESOURCES } from '../resources';

const article = (overrides: Record<string, string> = {}, body = 'Body') => {
  const fields = {
    title: '"제목: 부제"',
    slug: 'first-post',
    date: '2026-12-15',
    category: 'ocean',
    summary: '"요약"',
    ...overrides,
  };
  const lines = Object.entries(fields).map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join('\n')}\n---\n\n${body}\n`;
};

describe('parseResource', () => {
  it('reads quoted and bare values, keeping colons inside the title', () => {
    expect(parseResource('a.md', article())).toEqual({
      title: '제목: 부제',
      slug: 'first-post',
      date: '2026-12-15',
      category: 'ocean',
      summary: '요약',
      body: 'Body',
    });
  });

  it('keeps horizontal rules in the body', () => {
    expect(parseResource('a.md', article({}, 'One\n\n---\n\nTwo')).body).toBe('One\n\n---\n\nTwo');
  });

  it.each([
    ['an unknown category', { category: 'rail' }, /category/],
    ['an impossible date', { date: '2026-02-30' }, /date/],
    ['a slug that is not URL-safe', { slug: 'First Post' }, /slug/],
    ['the slug that is the English list', { slug: 'en' }, /slug/],
    ['an empty summary', { summary: '' }, /summary/],
  ])('rejects %s and names the file', (_, overrides, field) => {
    expect(() => parseResource('bad.md', article(overrides))).toThrow(/bad\.md/);
    expect(() => parseResource('bad.md', article(overrides))).toThrow(field);
  });

  it('reads an optional cover photo', () => {
    const cover = { cover: '/photos/port-1440.webp', coverAlt: '"항만"' };
    expect(parseResource('a.md', article(cover))).toMatchObject({
      cover: '/photos/port-1440.webp',
      coverAlt: '항만',
    });
  });

  it.each([
    ['without a description', { cover: '/photos/port-1440.webp' }, /coverAlt/],
    ['outside /photos', { cover: 'https://example.com/a.jpg', coverAlt: 'a' }, /cover/],
  ])('rejects a cover %s', (_, overrides, field) => {
    expect(() => parseResource('bad.md', article(overrides))).toThrow(field);
  });

  it('rejects a file without frontmatter', () => {
    expect(() => parseResource('bad.md', '# Title')).toThrow(/bad\.md: frontmatter/);
  });
});

describe('buildResources', () => {
  it('sorts newest first', () => {
    const slugs = buildResources({
      'a.md': article({ slug: 'old', date: '2026-01-01' }),
      'b.md': article({ slug: 'new', date: '2026-03-01' }),
      'c.md': article({ slug: 'middle', date: '2026-02-01' }),
    }).map((r) => r.slug);
    expect(slugs).toEqual(['new', 'middle', 'old']);
  });

  it('rejects a slug used twice', () => {
    expect(() => buildResources({ 'a.md': article(), 'b.md': article() })).toThrow(/first-post/);
  });
});

describe('lookups', () => {
  const list = buildResources({
    'a.md': article({ slug: 'old', date: '2026-01-01', category: 'air' }),
    'b.md': article({ slug: 'middle', date: '2026-02-01' }),
    'c.md': article({ slug: 'new', date: '2026-03-01' }),
  });

  it('finds the older and newer neighbours', () => {
    const found = findResource(list, 'middle');
    expect(found?.older?.slug).toBe('old');
    expect(found?.newer?.slug).toBe('new');
    expect(findResource(list, 'new')?.newer).toBeUndefined();
    expect(findResource(list, 'missing')).toBeNull();
  });

  it('filters by category and treats an unknown type as all', () => {
    expect(filterResources(list, parseCategory('air')).map((r) => r.slug)).toEqual(['old']);
    expect(filterResources(list, parseCategory('nonsense'))).toHaveLength(3);
    expect(filterResources(list, parseCategory(null))).toHaveLength(3);
  });

  it('estimates reading time from the text, not from addresses or sources', () => {
    const url = `https://example.com/${'a'.repeat(5000)}`;
    expect(readingMinutes('가'.repeat(1500))).toBe(3);
    expect(readingMinutes(`짧은 글 [링크](${url}) ![사진](${url})`)).toBe(1);
    expect(readingMinutes(`짧은 글\n\n## 출처\n${'나'.repeat(5000)}`)).toBe(1);
  });

  it('counts English by words', () => {
    expect(readingMinutes('word '.repeat(660), 'en')).toBe(3);
    expect(readingMinutes(`word\n\n## Sources\n${'word '.repeat(5000)}`, 'en')).toBe(1);
  });

  it('formats the date without a time zone shift', () => {
    expect(formatDate('2026-01-05')).toBe('2026년 1월 5일');
    expect(formatDate('2026-01-05', 'en')).toBe('January 5, 2026');
  });
});

it('loads the published articles', () => {
  expect(RESOURCES.ko.map((r) => r.slug)).toContain('logistics-insight-issue-1-2026-12-15');
});

it('ships every photo the articles use, in both sizes', () => {
  const photos = [...RESOURCES.ko, ...RESOURCES.en].flatMap(({ cover, body }) => [
    ...(cover ? [cover] : []),
    ...[...body.matchAll(/!\[[^\]]+\]\((\/photos\/[^)]+)\)/g)].map((match) => match[1]),
  ]);
  expect(photos.length).toBeGreaterThan(0);
  for (const photo of photos) {
    expect(photo).toMatch(/-1440\.webp$/);
    for (const file of [photo, photo.replace('-1440.webp', '-880.webp')]) {
      expect(existsSync(join(process.cwd(), 'public', file)), file).toBe(true);
    }
  }
});

// A figure or source changed in one language only is easy to miss by eye.
describe.each(RESOURCES.en)('English translation of $slug', (translation) => {
  const original = RESOURCES.ko.find(({ slug }) => slug === translation.slug);

  it('belongs to a Korean article with the same date, category and photo', () => {
    expect(original).toMatchObject({
      date: translation.date,
      category: translation.category,
    });
    // Compared on its own: an article may have no cover, and toMatchObject
    // treats an expected `cover: undefined` as a key that must exist.
    expect(original?.cover).toBe(translation.cover);
  });

  it('keeps the table figures, photos and source links', () => {
    const facts = (body = '') => ({
      links: [...body.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]),
      levels: body
        .split('\n')
        .filter((line) => line.startsWith('|'))
        // Only the numbers: "USD 4,358" and "US$4,358", or "초과" and "over",
        // say the same thing in each language.
        .map((line) => (line.split('|')[2].match(/\d[\d.,]*/g) ?? []).join(' '))
        .slice(1),
    });
    expect(facts(translation.body)).toEqual(facts(original?.body));
  });
});

it('gives every section of an article its own anchor', () => {
  for (const { slug, body } of [...RESOURCES.ko, ...RESOURCES.en]) {
    const ids = sectionHeadings(body).map(({ id }) => id);
    expect(ids, slug).not.toContain('');
    expect(new Set(ids).size, slug).toBe(ids.length);
  }
});

it('reads headings the way the body is rendered', () => {
  const body = [
    '## [Freight](https://example.com)',
    '## Rates & `space`',
    '## Freight',
    '```\n## not a heading\n```',
    '## 🚢',
  ].join('\n\n');
  expect(sectionHeadings(body)).toEqual([
    { id: 'freight', text: 'Freight' },
    { id: 'rates-space', text: 'Rates & space' },
    { id: 'freight-2', text: 'Freight' },
    { id: 'section', text: '🚢' },
  ]);
});

it('preloads only pages under /resources', async () => {
  for (const path of ['/', '/quote', '/admin', '/login', '/resourcesx']) {
    expect(preloadResourcePage(path), path).toBeNull();
  }
  for (const path of ['/resources', '/resources/en', '/resources/en/post', '/resources/post']) {
    await expect(preloadResourcePage(path), path).resolves.toBeUndefined();
  }
});
