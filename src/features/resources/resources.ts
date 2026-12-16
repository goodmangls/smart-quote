import { buildResources, type Resource } from './parseResource';
import type { ResourceCategory } from './categories';
import type { ResourceLanguage } from './language';

/** All articles per language, newest first. Adding a file to content/resources
 *  (Korean) or content/resources/en (English) adds an article. A translation
 *  carries the slug of its original, which is how the two pages find each other. */
export const RESOURCES: Record<ResourceLanguage, Resource[]> = {
  ko: buildResources(
    import.meta.glob<string>('/content/resources/*.md', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ),
  en: buildResources(
    import.meta.glob<string>('/content/resources/en/*.md', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ),
};

export function hasArticle(language: ResourceLanguage, slug: string): boolean {
  return RESOURCES[language].some((resource) => resource.slug === slug);
}

export function filterResources(
  resources: Resource[],
  category: ResourceCategory | null,
): Resource[] {
  return category ? resources.filter((r) => r.category === category) : resources;
}

export interface ResourceWithNeighbours {
  resource: Resource;
  older?: Resource;
  newer?: Resource;
}

export function findResource(
  resources: Resource[],
  slug: string | undefined,
): ResourceWithNeighbours | null {
  const index = resources.findIndex((r) => r.slug === slug);
  if (index === -1) return null;
  return {
    resource: resources[index],
    newer: resources[index - 1],
    older: resources[index + 1],
  };
}

// Korean is counted in characters, English in words.
const CHARACTERS_PER_MINUTE = 500;
const WORDS_PER_MINUTE = 220;

/** Reading time of the article text. Links and photos count by their label, not
 *  their address, and the source list at the end is left out. */
export function readingMinutes(body: string, language: ResourceLanguage = 'ko'): number {
  const text = body
    .split(/^## (?:출처|Sources)/m)[0]
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*|>-]/g, ' ');
  const minutes =
    language === 'en'
      ? text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE
      : text.replace(/\s/g, '').length / CHARACTERS_PER_MINUTE;
  return Math.max(1, Math.round(minutes));
}

const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

export function formatDate(date: string, language: ResourceLanguage = 'ko'): string {
  const [year, month, day] = date.split('-').map(Number);
  if (language === 'en') return `${MONTHS[month - 1]} ${day}, ${year}`;
  return `${year}년 ${month}월 ${day}일`;
}
