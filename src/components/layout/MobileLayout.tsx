import React, { useEffect, useRef } from 'react';
import { QuoteInput, QuoteResult } from '@/types';
import { InputSection } from '@/features/quote/components/InputSection';
import { ResultSection } from '@/features/quote/components/ResultSection';
import { ZoneUnavailableNotice } from '@/features/quote/components/ZoneUnavailableNotice';
import type { ZoneCarrier } from '@/features/quote/services/zoneAvailability';
import { Moon, Sun, Monitor, RotateCcw, FileDown, ChevronDown, Globe, Scale } from 'lucide-react';
import { AdminWidgets } from '@/pages/components/AdminWidgets';
import { CARRIER_BADGE_CLASS } from '@/config/carrier_metadata';
import { formatKRW, formatUSDInt } from '@/lib/format';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ResolvedMargin } from '@/api/marginRuleApi';

const LANGUAGES = [
  { code: 'en' as const, label: 'EN', flag: '🇺🇸' },
  { code: 'ko' as const, label: 'KO', flag: '🇰🇷' },
  { code: 'ja' as const, label: 'JA', flag: '🇯🇵' },
  { code: 'cn' as const, label: 'CN', flag: '🇨🇳' },
];

interface Props {
  isDarkMode: boolean;
  setIsDarkMode: (isDark: boolean) => void;
  isMobileView: boolean;
  setIsMobileView: (isMobile: boolean) => void;
  input: QuoteInput;
  setInput: React.Dispatch<React.SetStateAction<QuoteInput>>;
  result: QuoteResult | null;
  /** Destination has no zone in the selected carrier's table — show notice instead of result */
  zoneUnavailable?: boolean;
  /** Carriers with a zone for the destination; offered when the selected one has none. */
  zoneCarriers: readonly ZoneCarrier[];
  onMarginChange: (val: number) => void;
  onDownloadPdf: (currency?: 'krw' | 'usd') => void;
  onReset: () => void;
  scrollToResults: () => void;
  hideMargin?: boolean;
  resolvedMargin?: ResolvedMargin | null;
  /** DB-resolved FSC for the selected carrier; see useCarrierFscDefault. */
  carrierFscDefault?: number;
  isAdmin?: boolean;
  isKorean?: boolean;
}

export const MobileLayout: React.FC<Props> = ({
  isDarkMode,
  setIsDarkMode,
  isMobileView,
  setIsMobileView,
  input,
  setInput,
  result,
  zoneUnavailable,
  zoneCarriers,
  onMarginChange,
  onDownloadPdf,
  onReset,
  scrollToResults,
  hideMargin,
  resolvedMargin,
  carrierFscDefault,
  isAdmin,
  isKorean = true,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const prevCarrierRef = useRef(input.overseasCarrier);

  // Auto-scroll to results when carrier changes.
  //
  // The timeout is cleared on re-run: switching carriers faster than the delay
  // otherwise leaves one pending scroll per switch, and the result jumps once
  // for each of them.
  useEffect(() => {
    if (prevCarrierRef.current === input.overseasCarrier) return;
    prevCarrierRef.current = input.overseasCarrier;

    // Delay to allow result recalculation
    const timer = setTimeout(() => {
      document
        .getElementById('result-section')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);

    return () => clearTimeout(timer);
  }, [input.overseasCarrier]);
  const containerClass =
    'max-w-[420px] mx-auto border-x border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900 min-h-screen transition-all duration-300';
  const headerClass =
    'sticky top-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 h-14 flex items-center justify-between';
  const mainClass = 'px-4 py-6 pb-32 space-y-8';
  const bottomBarClass =
    'fixed bottom-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 shadow-lg w-full max-w-[420px] left-1/2 -translate-x-1/2 transition-all duration-300';

  return (
    <div className='min-h-screen bg-gray-200 dark:bg-black flex justify-center py-0 sm:py-8 transition-colors duration-200'>
      <div className={containerClass}>
        {/* Header */}
        <header className={headerClass}>
          <div className='flex items-center space-x-2'>
            <span className='text-base font-bold text-gray-900 dark:text-white tracking-tight'>
              {t('nav.smartQuote')}
            </span>
          </div>

          <div className='flex items-center space-x-1'>
            {/* Compact Language Switcher */}
            <div className='relative'>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'ko' | 'ja' | 'cn')}
                className='appearance-none bg-transparent text-xs text-gray-500 dark:text-gray-400 pl-5 pr-4 py-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-500/50'
                aria-label='Language'
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>
              <Globe className='w-3.5 h-3.5 absolute left-1 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none' />
            </div>

            {/* Reset Button */}
            <button
              onClick={onReset}
              className='p-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-500 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-red-400 transition-colors'
              aria-label='Reset Quote'
            >
              <RotateCcw className='w-4 h-4' />
            </button>

            {/* View Mode Toggle */}
            <button
              onClick={() => setIsMobileView(!isMobileView)}
              className='p-1.5 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors'
              aria-label='Switch to Desktop View'
            >
              <Monitor className='w-4 h-4' />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className='p-1.5 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors'
              aria-label='Toggle Dark Mode'
            >
              {isDarkMode ? <Sun className='w-4 h-4' /> : <Moon className='w-4 h-4' />}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className={mainClass}>
          <div className='flex flex-col space-y-8'>
            {/* Left Column: Input */}
            <div>
              <div className='mb-6'>
                <h2 className='text-lg font-semibold text-gray-800 dark:text-white'>
                  {t('calc.shipmentConfig')}
                </h2>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  {t('calc.shipmentConfigDesc')}
                </p>
              </div>

              <InputSection
                input={input}
                onChange={setInput}
                isMobileView={true}
                effectiveMarginPercent={result?.profitMargin}
                marginAmount={result?.profitAmount}
                totalQuoteAmount={result?.totalQuoteAmount}
                hideMargin={hideMargin}
                intlBase={result?.breakdown.intlBase}
                billableWeight={result?.billableWeight}
                resolvedMargin={resolvedMargin}
                carrierFscDefault={carrierFscDefault}
              />
              {isAdmin && <AdminWidgets />}
            </div>

            {/* Right Column: Result */}
            <div id='result-section'>
              {!result && zoneUnavailable && (
                <ZoneUnavailableNotice
                  carrier={(input.overseasCarrier || 'UPS') as ZoneCarrier}
                  country={input.destinationCountry}
                  alternatives={zoneCarriers}
                  onSwitchCarrier={(carrier) =>
                    setInput((prev) => ({ ...prev, overseasCarrier: carrier }))
                  }
                />
              )}
              {result && (
                <ResultSection
                  result={result}
                  input={input}
                  hideMargin={hideMargin}
                  onMarginChange={onMarginChange}
                  onDownloadPdf={onDownloadPdf}
                  onSwitchCarrier={(carrier) =>
                    setInput((prev) => ({ ...prev, overseasCarrier: carrier }))
                  }
                  marginPercent={input.marginPercent}
                  isKorean={isKorean}
                />
              )}
            </div>
          </div>
        </main>

        {/* Sticky Bottom Bar */}
        {result && (
          <div className={bottomBarClass}>
            {/* Top row: carrier badge + billable weight */}
            <div className='flex items-center gap-2 mb-1.5'>
              <span
                className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-bold tracking-wide ${
                  CARRIER_BADGE_CLASS[result.carrier as keyof typeof CARRIER_BADGE_CLASS] ?? ''
                }`}
              >
                {result.carrier}
              </span>
              <span className='inline-flex items-center gap-0.5 text-xs text-gray-500 dark:text-gray-400'>
                <Scale className='w-3 h-3' />
                {result.billableWeight.toFixed(1)}kg
              </span>
            </div>

            {/* Main row: price + action buttons */}
            <div className='flex justify-between items-center'>
              <div>
                <p className='text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
                  {t('calc.totalEstimate')}
                </p>
                <div className='flex items-baseline space-x-1'>
                  {isKorean ? (
                    <>
                      <p className='text-lg font-bold text-brand-blue-700 dark:text-brand-blue-400'>
                        {formatKRW(result.totalQuoteAmount)}
                      </p>
                      <span className='text-xs text-gray-500 dark:text-gray-400'>
                        ({formatUSDInt(result.totalQuoteAmountUSD)})
                      </span>
                    </>
                  ) : (
                    <p className='text-lg font-bold text-brand-blue-700 dark:text-brand-blue-400'>
                      {formatUSDInt(result.totalQuoteAmountUSD)}
                    </p>
                  )}
                </div>
              </div>

              <div className='flex items-center gap-1.5'>
                {/* PDF Download */}
                <button
                  onClick={() => onDownloadPdf(isKorean ? 'krw' : 'usd')}
                  className='p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors'
                  aria-label='Download PDF'
                >
                  <FileDown className='w-4.5 h-4.5' />
                </button>
                {/* View Details */}
                <button
                  onClick={scrollToResults}
                  className='flex items-center bg-brand-blue-600 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-lg shadow-brand-blue-600/25 hover:bg-brand-blue-500 active:scale-95 transition-all'
                >
                  {t('calc.viewDetails')}
                  <ChevronDown className='w-3.5 h-3.5 ml-1' />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
