import type { AddonRate } from '@/api/addonRateApi';
import type { QuoteInput } from '@/types';

/**
 * DB add-on rate rows (from /addon_rates/resolve) in the shape the quote
 * calculators read from `QuoteInput.resolvedAddonRates`. The calculator form
 * and the carrier comparison card both go through this, so a column priced
 * here uses the same rates as a quote for that carrier.
 */
export const toQuoteAddonRates = (
  rates: AddonRate[],
): NonNullable<QuoteInput['resolvedAddonRates']> =>
  rates.map((r) => ({
    code: r.code,
    carrier: r.carrier,
    nameEn: r.nameEn,
    nameKo: r.nameKo,
    chargeType: r.chargeType,
    unit: r.unit,
    amount: r.amount,
    perKgRate: r.perKgRate,
    ratePercent: r.ratePercent,
    minAmount: r.minAmount,
    fscApplicable: r.fscApplicable,
    autoDetect: r.autoDetect,
    selectable: r.selectable,
    condition: r.condition,
    detectRules: r.detectRules,
  }));
