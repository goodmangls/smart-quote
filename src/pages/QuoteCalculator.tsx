import React, { useState, useMemo, useEffect, useCallback } from 'react';
import * as Sentry from '@/lib/errorReporting';
import {
  QuoteInput,
  QuoteResult,
  QuoteDetail,
  Incoterm,
  PackingType,
  ShippingItemType,
} from '../types';
import { generatePDF } from '@/lib/pdfService';
import {
  calculateQuote,
  ZoneNotFoundError,
} from '@/features/quote/services/calculationService';
import { carriersWithZone } from '@/features/quote/services/zoneAvailability';
import { ZoneUnavailableNotice } from '@/features/quote/components/ZoneUnavailableNotice';
import { trackEvent, IntercomEvents } from '@/lib/intercom';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { QuoteHistoryPage } from '@/features/history/components/QuoteHistoryPage';
import { VIEW_PANEL_ID, viewTabId, type AppView } from '@/components/layout/quoteViews';
import { InputSection } from '@/features/quote/components/InputSection';
import { ResultSection } from '@/features/quote/components/ResultSection';
import { Header } from '@/components/layout/Header';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCarrierFscDefault } from '@/features/quote/hooks/useCarrierFscDefault';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useResolvedMargin } from '@/features/dashboard/hooks/useResolvedMargin';
import { useQuoteDeepLink } from '@/features/quote/hooks/useQuoteDeepLink';
import { CalculatorActionBar } from './components/CalculatorActionBar';
import { AdminWidgets } from './components/AdminWidgets';
import { Footer } from '@/components/layout/Footer';
import { MobileStickyBottomBar } from './components/MobileStickyBottomBar';
import { getQuoteAccessFlags } from './quoteAccess';
import { ADMIN_DEFAULT_MARGIN_PERCENT, INITIAL_INPUT, initialInputFor } from './quoteDefaults';

const reportedCalculationErrors = new Set<string>();

const QuoteCalculator: React.FC<{ isPublic?: boolean }> = ({ isPublic = false }) => {
  const [currentView, setCurrentView] = useState<AppView>('calculator');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);

  const { isDarkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { isAdmin, hideMargin, isKorean } = getQuoteAccessFlags(user, isPublic);
  const canSaveAndViewHistory = !!user;

  // Phase 1.5 — apply /quote?origin=...&dest=...&weight=... deep-link prefill
  // exactly once on initial mount. UTM params (utm_source/medium/campaign) are
  // ignored here and read by GTM/GA4 directly for attribution.
  const deepLink = useQuoteDeepLink();
  const [input, setInput] = useState<QuoteInput>(() => ({
    ...INITIAL_INPUT,
    ...deepLink.partial,
  }));
  // Fuel surcharge defaults come from the DB (the admin FSC widget), falling
  // back to the shipped constant while that request is in flight. The hook owns
  // the carrier-switch reset and the "don't clobber a manual rate" rule.
  const applyFsc = useCallback(
    (next: number) => setInput((prev) => ({ ...prev, fscPercent: next })),
    [],
  );
  const carrierFscDefault = useCarrierFscDefault({
    carrier: input.overseasCarrier || 'UPS',
    fscPercent: input.fscPercent,
    onApply: applyFsc,
  });

  // Destination without a zone in the selected carrier's official table: there
  // is no fallback zone, so instead of a silently guessed rate the result
  // column shows an explicit "zone unavailable" notice.
  const activeCarrier = (input.overseasCarrier || 'UPS') as 'UPS' | 'DHL' | 'FEDEX';
  const zoneCarriers = useMemo(
    () => carriersWithZone(input.destinationCountry),
    [input.destinationCountry],
  );
  const zoneUnavailable = !zoneCarriers.includes(activeCarrier);
  const switchCarrier = useCallback(
    (carrier: 'UPS' | 'DHL' | 'FEDEX') =>
      setInput((prev) => ({ ...prev, overseasCarrier: carrier })),
    [],
  );

  const result = useMemo<QuoteResult | null>(() => {
    if (zoneUnavailable) return null;
    try {
      return calculateQuote(input);
    } catch (error) {
      // Expected condition, surfaced by the ZoneUnavailableNotice — not a
      // broken rate table, so keep it out of Sentry.
      if (error instanceof ZoneNotFoundError) return null;
      // The memo re-runs on every keystroke — report each distinct failure
      // once per session so a broken input/rate combination doesn't flood
      // Sentry, but never let it fail silently (empty result column).
      const key = error instanceof Error ? error.message : String(error);
      if (!reportedCalculationErrors.has(key)) {
        reportedCalculationErrors.add(key);
        Sentry.captureException(error, { tags: { feature: 'quote-calculation' } });
      }
      return null;
    }
  }, [input, zoneUnavailable]);

  // Debounced Intercom event: fire 2s after the user stops editing so the
  // operator side sees one event per real quote, not one per keystroke.
  // Deps are intentionally fine-grained (not the whole `result` object) so we
  // don't re-schedule on every unrelated recalc identity change.
  useEffect(() => {
    if (!result) return;
    const handle = window.setTimeout(() => {
      trackEvent(IntercomEvents.QuoteCalculated, {
        carrier: input.overseasCarrier,
        destination: input.destinationCountry,
        zone: result.appliedZone,
        billable_weight_kg: result.billableWeight,
        total_krw: result.totalQuoteAmount,
      });
    }, 2000);
    return () => window.clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    result?.totalQuoteAmount,
    result?.appliedZone,
    result?.billableWeight,
    input.overseasCarrier,
    input.destinationCountry,
  ]);

  const hasManuallyChangedMargin = React.useRef(false);
  const marginResolutionTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const { data: resolvedMargin } = useResolvedMargin(
    user?.email,
    user?.nationality,
    result?.billableWeight,
  );

  // See ADMIN_DEFAULT_MARGIN_PERCENT for why this is 0.
  React.useEffect(() => {
    if (!isAdmin) return;
    if (hasManuallyChangedMargin.current) return;
    setInput((prev) => ({ ...prev, marginPercent: ADMIN_DEFAULT_MARGIN_PERCENT }));
  }, [isAdmin]);

  React.useEffect(() => {
    if (!result || hasManuallyChangedMargin.current) return;
    if (isAdmin) return; // Admin sets margin freely — skip auto-resolution

    if (marginResolutionTimeout.current) clearTimeout(marginResolutionTimeout.current);

    marginResolutionTimeout.current = setTimeout(() => {
      let defaultMargin: number;

      if (resolvedMargin) {
        defaultMargin = resolvedMargin.marginPercent;
      } else {
        const weight = result.billableWeight;
        if (isKorean) {
          defaultMargin = weight >= 20 ? 19 : 24;
        } else {
          defaultMargin = weight >= 20 ? 24 : 32;
        }
      }

      if (input.marginPercent !== defaultMargin) {
        setInput((prev) => ({ ...prev, marginPercent: defaultMargin }));
      }
    }, 300);

    return () => {
      if (marginResolutionTimeout.current) clearTimeout(marginResolutionTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally track only billableWeight, not entire result
  }, [
    result?.billableWeight,
    resolvedMargin,
    carrierFscDefault,
    user?.nationality,
    user?.email,
    isKorean,
    input.marginPercent,
  ]);

  const handleMarginChange = (newMargin: number) => {
    hasManuallyChangedMargin.current = true;
    setInput((prev: QuoteInput) => ({ ...prev, marginPercent: newMargin }));
  };

  const handleDuplicate = (quote: QuoteDetail) => {
    const duplicatedInput: QuoteInput = {
      originCountry: quote.originCountry || 'KR',
      destinationCountry: quote.destinationCountry,
      destinationZip: quote.destinationZip || '',
      incoterm: (quote.incoterm as Incoterm) || Incoterm.DAP,
      packingType: (quote.packingType as PackingType) || PackingType.NONE,
      shippingItemType:
        (quote.shippingItemType as ShippingItemType) || ShippingItemType.NON_DOCUMENT,
      items: quote.items.map((item, i) => ({ ...item, id: String(i + 1) })),
      marginPercent: quote.marginPercent,
      dutyTaxEstimate: quote.dutyTaxEstimate,
      exchangeRate: quote.exchangeRate,
      fscPercent: quote.fscPercent,
      overseasCarrier: (quote.overseasCarrier as QuoteInput['overseasCarrier']) || 'UPS',
      shippingMode: 'Door-to-Door',
      manualPackingCost: quote.manualPackingCost ?? undefined,
    };
    setInput(duplicatedInput);
    hasManuallyChangedMargin.current = true;
    setCurrentView('calculator');
  };

  const handleReset = () => setShowResetConfirm(true);
  const handleDownloadPdf = async (currency?: 'krw' | 'usd') =>
    result && (await generatePDF(input, result, undefined, { isAdmin, isKorean, currency }));
  const handleQuoteSaved = () => setCurrentView('history');
  const scrollToResults = () =>
    document
      .getElementById('result-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const layoutProps = {
    isDarkMode,
    setIsDarkMode: (v: boolean) => {
      if (v !== isDarkMode) toggleDarkMode();
    },
    isMobileView,
    setIsMobileView,
    input,
    setInput,
    result,
    zoneUnavailable,
    zoneCarriers,
    onMarginChange: handleMarginChange,
    onDownloadPdf: handleDownloadPdf,
    onReset: handleReset,
    scrollToResults,
    hideMargin,
    resolvedMargin,
    isAdmin,
    isKorean,
  };

  return (
    <div className='bg-gray-50 dark:bg-gray-950 min-h-screen font-sans transition-colors duration-200'>
      <Header />
      <CalculatorActionBar
        currentView={currentView}
        onViewChange={setCurrentView}
        canSaveAndViewHistory={canSaveAndViewHistory}
        input={input}
        result={result}
        onQuoteSaved={handleQuoteSaved}
        onReset={handleReset}
        isMobileView={isMobileView}
        onToggleMobileView={() => setIsMobileView(!isMobileView)}
      />

      {/* The page's one h1, visually hidden: the visible headings are per-column
          h2s, and desktop, mobile and history views all sit under this title. */}
      <h1 className='sr-only'>{t('calc.pageTitle')}</h1>
      {/* Guests get no view tabs, so there is no tab for a tabpanel to belong to. */}
      <div
        {...(canSaveAndViewHistory && {
          role: 'tabpanel',
          id: VIEW_PANEL_ID,
          'aria-labelledby': viewTabId(currentView),
        })}
      >
        {currentView === 'calculator' ? (
          <>
            {isMobileView ? (
              <MobileLayout {...layoutProps} />
            ) : (
              <main className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32 lg:pb-8'>
                <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
                  <div className='lg:col-span-7 space-y-8'>
                    <div>
                      <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
                        {t('calc.shipmentConfig')}
                      </h2>
                      <p className='text-sm text-gray-500 dark:text-gray-400 mt-1'>
                        {t('calc.shipmentConfigDesc')}
                      </p>
                    </div>
                    <InputSection
                      input={input}
                      onChange={setInput}
                      isMobileView={false}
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
                  <div className='lg:col-span-5 lg:sticky top-24' id='result-section'>
                    {!result && zoneUnavailable && (
                      <ZoneUnavailableNotice
                        carrier={activeCarrier}
                        country={input.destinationCountry}
                        alternatives={zoneCarriers}
                        onSwitchCarrier={switchCarrier}
                      />
                    )}
                    {result && (
                      <ResultSection
                        result={result}
                        input={input}
                        hideMargin={hideMargin}
                        onMarginChange={handleMarginChange}
                        onDownloadPdf={handleDownloadPdf}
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
            )}
            {result && !isMobileView && (
              <MobileStickyBottomBar
                result={result}
                isKorean={isKorean}
                onViewDetails={scrollToResults}
              />
            )}
          </>
        ) : (
          <QuoteHistoryPage onDuplicate={handleDuplicate} hideMargin={hideMargin} />
        )}
      </div>

      <div className='hidden lg:block'>
        <Footer />
      </div>

      <ConfirmDialog
        open={showResetConfirm}
        title={t('calc.resetTitle')}
        message={t('calc.resetMessage')}
        confirmLabel={t('calc.resetQuote')}
        variant='warning'
        onConfirm={() => {
          setShowResetConfirm(false);
          // A reset is a real reset: drop the "admin typed a margin" flag so the
          // role default (and, for members, rule auto-resolution) applies again.
          hasManuallyChangedMargin.current = false;
          setInput(initialInputFor(isAdmin));
        }}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
};

export default QuoteCalculator;
