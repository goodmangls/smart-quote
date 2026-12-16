import { preloadable } from '@/lib/preloadable';

export const ResourcesPage = preloadable(() =>
  import('@/pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage })),
);
export const ResourceArticlePage = preloadable(() =>
  import('@/pages/ResourceArticlePage').then((m) => ({ default: m.ResourceArticlePage })),
);
export const ResourceNotFoundPage = preloadable(() =>
  import('@/pages/ResourceNotFoundPage').then((m) => ({ default: m.ResourceNotFoundPage })),
);

/** Fetches the page for an address under /resources. Null for any other address. */
export function preloadResourcePage(pathname: string): Promise<void> | null {
  const match = pathname.match(/^\/resources(?:\/en)?(?:\/([^/]+))?\/?$/);
  if (!match) return null;
  return match[1] ? ResourceArticlePage.preload() : ResourcesPage.preload();
}
