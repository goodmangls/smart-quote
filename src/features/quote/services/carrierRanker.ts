import type { CarrierComparisonItem, CarrierBadge, CarrierSortKey } from '@/types';

/** Shorter minimum first; on an equal minimum, the shorter maximum promises less. */
const compareTransit = (a: CarrierComparisonItem, b: CarrierComparisonItem): number =>
  a.transitDaysMin - b.transitDaysMin || a.transitDaysMax - b.transitDaysMax;

/**
 * Assign badges (cheapest / fastest / greenest) to carrier comparison items.
 * Cheapest and greenest go to exactly one carrier (first-match on tie).
 * Fastest goes to a carrier only when its transit range is strictly the best:
 * a shared range means no carrier is faster, and naming one would be a claim
 * the data does not support.
 * Returns new array with badges populated; does not mutate input.
 */
export function assignBadges(items: CarrierComparisonItem[]): CarrierComparisonItem[] {
  if (items.length === 0) return [];

  const cheapestIdx = items.reduce(
    (min, item, i) => (item.revenueKrw < items[min].revenueKrw ? i : min),
    0
  );

  const bestTransitIdx = items.reduce(
    (best, item, i) => (compareTransit(item, items[best]) < 0 ? i : best),
    0
  );
  const transitTied = items.some(
    (item, i) => i !== bestTransitIdx && compareTransit(item, items[bestTransitIdx]) === 0
  );
  const fastestIdx = transitTied ? -1 : bestTransitIdx;

  // Greenest: lowest non-null co2Kg. Returns -1 if all null.
  let greenestIdx = -1;
  let lowestCo2 = Infinity;
  items.forEach((item, i) => {
    if (item.co2Kg !== null && item.co2Kg < lowestCo2) {
      lowestCo2 = item.co2Kg;
      greenestIdx = i;
    }
  });

  return items.map((item, i) => {
    const badges: CarrierBadge[] = [];
    if (i === cheapestIdx) badges.push('cheapest');
    if (i === fastestIdx) badges.push('fastest');
    if (i === greenestIdx) badges.push('greenest');
    return { ...item, badges };
  });
}

/**
 * Rank carriers by the given sort key. Always applies badges first.
 * For 'co2' sort, items with null co2Kg are pushed to the end.
 */
export function rankCarriers(
  items: CarrierComparisonItem[],
  sortBy: CarrierSortKey
): CarrierComparisonItem[] {
  const withBadges = assignBadges(items);

  return [...withBadges].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.revenueKrw - b.revenueKrw;
      case 'transit':
        return compareTransit(a, b);
      case 'co2':
        if (a.co2Kg === null && b.co2Kg === null) return 0;
        if (a.co2Kg === null) return 1;
        if (b.co2Kg === null) return -1;
        return a.co2Kg - b.co2Kg;
      case 'quality':
        return b.qualityScore - a.qualityScore;
    }
  });
}
