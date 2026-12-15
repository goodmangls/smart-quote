import React from 'react';
import { CATEGORY_BADGES, CATEGORY_LABELS, type ResourceCategory } from '../categories';

export const CategoryBadge: React.FC<{ category: ResourceCategory }> = ({ category }) => (
  <span
    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${CATEGORY_BADGES[category]}`}
  >
    {CATEGORY_LABELS[category]}
  </span>
);
