import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getCountryDisplayName } from '@/config/options';
import type { ZoneCarrier } from '@/features/quote/services/zoneAvailability';

interface Props {
  carrier: ZoneCarrier;
  country: string;
  /** Carriers that do have a zone for `country`, in display order. */
  alternatives: readonly ZoneCarrier[];
  onSwitchCarrier: (carrier: ZoneCarrier) => void;
}

const CARRIER_DISPLAY: Record<ZoneCarrier, string> = {
  UPS: 'UPS',
  DHL: 'DHL',
  FEDEX: 'FedEx',
};

/**
 * Shown in place of the quote result when the destination country has no zone
 * in the selected carrier's official zone table. There is no fallback zone —
 * quoting an unmapped destination off a guessed zone is worse than no quote.
 *
 * The notice names the carriers that can quote the destination and switches to
 * one in a click; without that the shipper had to try each carrier blind,
 * because the comparison card needs a result to render (DESIGN.md §8.6).
 */
export const ZoneUnavailableNotice: React.FC<Props> = ({
  carrier,
  country,
  alternatives,
  onSwitchCarrier,
}) => {
  const { t } = useLanguage();
  const carrierName = CARRIER_DISPLAY[carrier];
  const countryName = getCountryDisplayName(country);
  const options = alternatives.filter((c) => c !== carrier);

  return (
    <div className='rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 px-4 py-4'>
      <div className='flex items-start gap-3'>
        <AlertTriangle className='h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5' aria-hidden='true' />
        <div className='min-w-0'>
          <h3 className='text-sm font-bold text-amber-800 dark:text-amber-200'>
            {t('zone.unavailable.title').replace('{carrier}', carrierName)}
          </h3>
          <p className='mt-1 text-sm text-amber-700 dark:text-amber-300'>
            {t('zone.unavailable.message')
              .replace('{country}', countryName)
              .replace(/\{carrier\}/g, carrierName)}
          </p>
          {options.length > 0 ? (
            <div className='mt-3'>
              <p className='text-xs font-semibold text-amber-800 dark:text-amber-200'>
                {t('zone.unavailable.alternatives')}
              </p>
              <div className='mt-2 flex flex-wrap gap-2'>
                {options.map((option) => (
                  <button
                    key={option}
                    type='button'
                    onClick={() => onSwitchCarrier(option)}
                    aria-label={t('zone.unavailable.switchTo').replace(
                      '{carrier}',
                      CARRIER_DISPLAY[option],
                    )}
                    className='inline-flex items-center rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-gray-900 px-3 py-1.5 text-sm font-medium text-gray-800 dark:text-gray-100 hover:bg-amber-100 dark:hover:bg-gray-800 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/50'
                  >
                    {CARRIER_DISPLAY[option]}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className='mt-3 text-sm font-medium text-amber-800 dark:text-amber-200'>
              {t('zone.unavailable.noneAvailable')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
