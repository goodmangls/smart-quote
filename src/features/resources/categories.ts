export const RESOURCE_CATEGORIES = ['newsletter', 'ocean', 'air', 'market'] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  newsletter: '뉴스레터',
  ocean: '해상',
  air: '항공',
  market: '시장 분석',
};

// DESIGN.md §8.11 — kind badges take brand-blue, cyan, emerald, amber in order.
export const CATEGORY_BADGES: Record<ResourceCategory, string> = {
  newsletter:
    'bg-brand-blue-100 text-brand-blue-700 dark:bg-brand-blue-900/40 dark:text-brand-blue-300',
  ocean: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300',
  air: 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-400',
  market: 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-400',
};

/** `?type=` value to a category. Anything unknown means "all". */
export function parseCategory(value: string | null): ResourceCategory | null {
  return RESOURCE_CATEGORIES.find((category) => category === value) ?? null;
}
