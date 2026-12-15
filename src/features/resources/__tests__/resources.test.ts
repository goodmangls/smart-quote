import { parseCategory } from '../categories';
import { buildResources, parseResource } from '../parseResource';
import { filterResources, findResource, formatDate, RESOURCES } from '../resources';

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
    ['an empty summary', { summary: '' }, /summary/],
  ])('rejects %s and names the file', (_, overrides, field) => {
    expect(() => parseResource('bad.md', article(overrides))).toThrow(/bad\.md/);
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

  it('formats the date without a time zone shift', () => {
    expect(formatDate('2026-01-05')).toBe('2026년 1월 5일');
  });
});

it('loads the published articles', () => {
  expect(RESOURCES.map((r) => r.slug)).toContain('logistics-insight-issue-1-2026-12-15');
});
