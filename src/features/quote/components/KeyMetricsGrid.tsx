import React from 'react';
import { QuoteResult } from '@/types';
import { formatNumDec } from '@/lib/format';
import { resultStyles } from './result-styles';

interface Props {
  result: QuoteResult;
  hideMargin?: boolean;
}

export const KeyMetricsGrid: React.FC<Props> = ({ result, hideMargin }) => {
  const formatNum = formatNumDec;
  const { metricCardClass } = resultStyles;

  return (
      <div className={`grid ${hideMargin ? 'grid-cols-2' : 'grid-cols-3'} gap-3 sm:gap-4`}>
        <div className={metricCardClass}>
            <span className="block text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Act. Weight</span>
            <span className="block text-sm sm:text-base font-bold text-gray-800 dark:text-white">{formatNum(result.totalActualWeight)} <span className="text-xs font-normal text-gray-500 dark:text-gray-400">kg</span></span>
        </div>
        <div className={metricCardClass}>
            <span className="block text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Bill. Weight</span>
            <span className="block text-sm sm:text-base font-bold text-brand-blue-600 dark:text-brand-blue-400">{formatNum(result.billableWeight)} <span className="text-xs font-normal text-gray-500 dark:text-gray-400">kg</span></span>
        </div>
        {!hideMargin && (
          <div className={metricCardClass}>
              <span className="block text-xs text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">Margin</span>
              <span className={`block text-sm sm:text-base font-bold ${result.profitMargin < 10 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>{result.profitMargin}%</span>
          </div>
        )}
      </div>
  );
};
