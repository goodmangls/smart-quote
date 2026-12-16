import { z } from 'zod';
import { RESOURCE_CATEGORIES } from './categories';

function isCalendarDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

const frontmatterSchema = z
  .object({
    title: z.string().min(1),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use lowercase letters, digits and hyphens')
      .refine((slug) => slug !== 'en', '/resources/en is the English list'),
    // Kept as a string: a Date would shift by a day for readers west of Korea.
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD')
      .refine(isCalendarDate, 'not a real date'),
    category: z.enum(RESOURCE_CATEGORIES),
    summary: z.string().min(1),
    /** Photo for the article header and its card. See components/ArticlePhoto.tsx. */
    cover: z
      .string()
      .regex(/^\/photos\/[a-z0-9-]+-1440\.webp$/, 'use /photos/<name>-1440.webp')
      .optional(),
    coverAlt: z.string().min(1).optional(),
  })
  .refine((fields) => !fields.cover || fields.coverAlt, {
    path: ['coverAlt'],
    message: 'describe the cover photo',
  });

export type Resource = z.infer<typeof frontmatterSchema> & { body: string };

function unquote(value: string): string {
  const quoted = value.match(/^"(.*)"$/) ?? value.match(/^'(.*)'$/);
  return quoted ? quoted[1].replace(/\\"/g, '"') : value;
}

/** Splits `key: value` frontmatter from the Markdown body and validates it.
 *  Throws with the file name so a bad article stops the build. */
export function parseResource(file: string, raw: string): Resource {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: frontmatter block (--- … ---) not found`);

  const fields = Object.fromEntries(
    match[1]
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => {
        const separator = line.indexOf(':');
        if (separator === -1) throw new Error(`${file}: cannot read frontmatter line "${line}"`);
        return [line.slice(0, separator).trim(), unquote(line.slice(separator + 1).trim())];
      }),
  );

  const result = frontmatterSchema.safeParse(fields);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`${file}: invalid frontmatter — ${problems.join('; ')}`);
  }
  return { ...result.data, body: match[2].trim() };
}

/** Parses every file, rejects duplicate slugs, and returns newest first. */
export function buildResources(files: Record<string, string>): Resource[] {
  const resources = Object.entries(files).map(([file, raw]) => parseResource(file, raw));
  const slugs = resources.map((r) => r.slug);
  const duplicate = slugs.find((slug, i) => slugs.indexOf(slug) !== i);
  if (duplicate) throw new Error(`content/resources: slug "${duplicate}" is used twice`);

  return [...resources].sort(
    (a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug),
  );
}
