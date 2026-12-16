import React from 'react';
import { CATEGORY_BADGES, type ResourceCategory } from '../categories';
import { useResourceLanguage } from '../language';
import { RESOURCE_TEXT } from '../text';

export const CategoryBadge: React.FC<{ category: ResourceCategory }> = ({ category }) => {
  const text = RESOURCE_TEXT[useResourceLanguage()];
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${CATEGORY_BADGES[category]}`}
    >
      {text.categories[category]}
    </span>
  );
};
