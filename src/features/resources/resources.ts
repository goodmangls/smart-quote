import { buildResources, type Resource } from './parseResource';
import type { ResourceCategory } from './categories';

/** All articles, newest first. Adding a file to content/resources adds an article. */
export const RESOURCES: Resource[] = buildResources(
  import.meta.glob<string>('/content/resources/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);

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

export function formatDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
}
