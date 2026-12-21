import React, { useId } from 'react';
import { QuoteInput } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { UPS_FSC_URL, DHL_FSC_URL, FEDEX_FSC_URL, defaultFscFor } from '@/config/rates';
import { MAX_MARGIN_PERCENT } from '@/config/business-rules';
import { TrendingUp, ExternalLink, Target } from 'lucide-react';
import { formatKRW } from '@/lib/format';
import { inputStyles } from './input-styles';
import type { ResolvedMargin } from '@/api/marginRuleApi';

interface Props {
  input: QuoteInput;
  onFieldChange: <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) => void;
  isMobileView: boolean;
  effectiveMarginPercent?: number;
  hideMargin?: boolean;
  resolvedMargin?: ResolvedMargin | null;
  /** Margin the current % actually produces (KRW), from the live calculation. */
  marginAmount?: number;
  /** Total the customer would be quoted (KRW), from the live calculation. */
  totalQuoteAmount?: number;
  /**
   * FSC an emptied field falls back to — the DB rate the calculator resolved.
   * Omitted (tests, standalone use) means the shipped constant for the carrier.
   */
  carrierFscDefault?: number;
}

export const FinancialSection: React.FC<Props> = ({
  input,
  onFieldChange,
  isMobileView,
  hideMargin,
  resolvedMargin,
  carrierFscDefault,
  marginAmount,
  totalQuoteAmount,
}) => {
  const fid = useId();
  const { inputClass, labelClass, grayCardClass } = inputStyles;
  const ic = inputClass(isMobileView);
  const lc = labelClass(isMobileView);
  const { t, language } = useLanguage();
  const isKo = language === 'ko';

  const financialGrid = `grid grid-cols-1 ${!isMobileView ? 'sm:grid-cols-3' : 'grid-cols-2'} gap-3`;

  // The FSC box keeps its own draft text so an emptied field can stay empty
  // while the quote falls back to the carrier default. Binding `value` straight
  // to input.fscPercent would refill the box the moment it was cleared, and
  // pushing 0 instead would mean an accidental clear silently strips the whole
  // fuel surcharge — the backend honours an explicit 0.
  const fscDefault = carrierFscDefault ?? defaultFscFor(input.overseasCarrier);
  const [fscDraft, setFscDraft] = React.useState<string>(String(input.fscPercent));
  const pushedFsc = React.useRef<number>(input.fscPercent);

  // Re-sync only when the value changed somewhere else (carrier switch, loading
  // a saved quote). Without the ref this would overwrite the user's own draft.
  React.useEffect(() => {
    if (input.fscPercent !== pushedFsc.current) {
      pushedFsc.current = input.fscPercent;
      setFscDraft(String(input.fscPercent));
    }
  }, [input.fscPercent]);

  const handleFscChange = (raw: string) => {
    setFscDraft(raw);
    const next = raw.trim() === '' ? fscDefault : Number(raw);
    // Reject junk (a lone "-", "e") instead of collapsing it to a number.
    if (Number.isNaN(next) || next < 0) return;
    pushedFsc.current = next;
    onFieldChange('fscPercent', next);
  };

  return (
    <div className={grayCardClass}>
      <div className='flex items-center justify-between mb-4'>
        <h3 className='text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider flex items-center'>
          <TrendingUp className='w-4 h-4 mr-2 text-brand-blue-600 dark:text-brand-blue-400' />
          {t('calc.section.financial')}
        </h3>
        <div className='flex items-center gap-3'>
          <a
            href={UPS_FSC_URL}
            target='_blank'
            rel='noopener noreferrer'
            className='text-xs text-gray-500 dark:text-gray-400 hover:text-brand-blue-600 flex items-center transition-colors'
            title='Check Official UPS FSC'
          >
            UPS FSC <ExternalLink className='w-3 h-3 ml-1' />
          </a>
          <a
            href={DHL_FSC_URL}
            target='_blank'
            rel='noopener noreferrer'
            className='text-xs text-gray-500 dark:text-gray-400 hover:text-yellow-600 flex items-center transition-colors'
            title='Check Official DHL Fuel Surcharge'
          >
            DHL FSC <ExternalLink className='w-3 h-3 ml-1' />
          </a>
          <a
            href={FEDEX_FSC_URL}
            target='_blank'
            rel='noopener noreferrer'
            className='text-xs text-gray-500 dark:text-gray-400 hover:text-emerald-600 flex items-center transition-colors'
            title='Check Official FedEx Fuel Surcharge'
          >
            FedEx FSC <ExternalLink className='w-3 h-3 ml-1' />
          </a>
        </div>
      </div>
      <div className={financialGrid}>
        <div>
          <label htmlFor={`${fid}-1`} className={lc}>Ex. Rate (KRW/USD)</label>
          <div className='relative rounded-lg shadow-sm'>
            <div className='pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3'>
              <span className='text-gray-500 dark:text-gray-400 sm:text-sm font-bold'>&#8361;</span>
            </div>
            <input id={`${fid}-1`}
              type='number'
              step='any'
              min='1'
              value={input.exchangeRate}
              onChange={(e) => {
                const v = Number(e.target.value);
                onFieldChange('exchangeRate', isNaN(v) || v < 1 ? 1 : v);
              }}
              className={`${ic} pl-8 pr-20`}
              placeholder='1430'
              inputMode='decimal'
              autoComplete='off'
            />
          </div>
          <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
            {t('calc.financial.exchangeHint')}
          </p>
        </div>
        <div>
          <label htmlFor={`${fid}-2`} className={lc}>FSC %</label>
          <div className='relative rounded-lg shadow-sm'>
            <input id={`${fid}-2`}
              type='number'
              step='0.01'
              min='0'
              value={fscDraft}
              onChange={(e) => handleFscChange(e.target.value)}
              className={`${ic} pr-20`}
              placeholder='30.25'
              inputMode='decimal'
              autoComplete='off'
            />
            <div className='pointer-events-none absolute inset-y-0 right-16 flex items-center'>
              <span className='text-gray-500 dark:text-gray-400 sm:text-sm font-bold'>%</span>
            </div>
          </div>
          <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
            {t('calc.financial.fscHint')}
          </p>
        </div>
        {!hideMargin && (
          <div>
            <label htmlFor={`${fid}-3`} className={lc}>Target Margin (%)</label>
            <div className='relative rounded-lg shadow-sm'>
              <input id={`${fid}-3`}
                type='number'
                step='0.1'
                min='0'
                max={MAX_MARGIN_PERCENT}
                value={input.marginPercent}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  // Same cap as the pricing engine (FE and BE), so the field never
                  // shows a margin the quote does not use.
                  onFieldChange('marginPercent', isNaN(v) || v < 0 ? 0 : Math.min(v, MAX_MARGIN_PERCENT));
                }}
                className={`${ic} pr-16`}
                placeholder='15'
                inputMode='decimal'
                autoComplete='off'
              />
              <div className='pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3'>
                <span className='text-gray-500 dark:text-gray-400 sm:text-sm font-bold'>%</span>
              </div>
            </div>
            {/* The margin is the admin's call, so the field says so and shows what
                the current % is doing right now. The amounts come from the same
                useMemo the result panel renders, so they move as the admin types —
                that live movement is the point, not the prose. */}
            <p className='mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400'>
              {input.marginPercent === 0
                ? t('calc.financial.marginZero')
                : t('calc.financial.marginHint')}
            </p>
            {marginAmount !== undefined && totalQuoteAmount !== undefined && (
              <div
                className={`mt-1 flex items-start gap-1.5 text-xs leading-relaxed ${
                  input.marginPercent === 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <TrendingUp className='w-3 h-3 flex-shrink-0 mt-0.5' />
                <span>
                  {t('calc.financial.marginLive')
                    .replace('{amount}', formatKRW(marginAmount))
                    .replace('{total}', formatKRW(totalQuoteAmount))}
                </span>
              </div>
            )}
            {/* Reference only. Admin quotes skip auto-resolution (QuoteCalculator),
                so this rule is NOT what the field holds — labelling it "적용" would
                contradict the 0 sitting in the input. */}
            {resolvedMargin && (
              <div className='mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400'>
                <Target className='w-3 h-3 flex-shrink-0 mt-0.5' />
                <span>
                  {`${isKo ? '참고 룰' : 'Reference rule'}: ${
                    resolvedMargin.matchedRule
                      ? resolvedMargin.matchedRule.name
                      : isKo
                        ? '기본값'
                        : 'default'
                  } → ${resolvedMargin.marginPercent}%`}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
