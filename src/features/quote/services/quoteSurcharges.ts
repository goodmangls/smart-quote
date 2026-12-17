import { QuoteInput, CostBreakdown } from '@/types';
import type { ResolvedSurcharge } from '@/api/surchargeApi';

type AppliedSurcharges = NonNullable<CostBreakdown['appliedSurcharges']>;

/** A freshly calculated line; only saved quotes can lack the billed amount. */
type CalculatedSurcharges = Array<AppliedSurcharges[number] & { appliedAmount: number }>;

export interface SystemSurchargeResult {
  total: number;
  /**
   * Left undefined — not [] — when nothing applies, because the breakdown field is
   * optional and consumers (PDF, detail modal, saved-quote payload) distinguish
   * "no surcharge section" from "an empty one".
   */
  applied?: CalculatedSurcharges;
}

/**
 * Rate suffix and billed KRW of one surcharge line, for screens and PDFs that also
 * show saved quotes. Older saved quotes have no `appliedAmount`: their `amount` is the
 * billed KRW and the declared rate is unknown, so no suffix is shown.
 */
export const describeSurchargeLine = (
  s: AppliedSurcharges[number],
): { rateSuffix: string; billedKrw: number } =>
  s.appliedAmount === undefined
    ? { rateSuffix: '', billedKrw: s.amount }
    : { rateSuffix: s.chargeType === 'rate' ? ` (${s.amount}%)` : '', billedKrw: s.appliedAmount };

/**
 * Resolves DB-driven surcharges (War Risk, PSS, EBS, …) against a carrier base rate.
 *
 * `rate` surcharges are a percentage of the base rate; `fixed` ones are a KRW amount.
 * Each line is rounded on its own before summing, so the total is the sum of the
 * displayed line amounts rather than a rounded sum — the two differ, and the
 * displayed lines are what a customer adds up.
 */
export const computeSystemSurcharges = (
  resolved: QuoteInput['resolvedSurcharges'],
  intlBase: number,
): SystemSurchargeResult => {
  if (!resolved || resolved.length === 0) return { total: 0 };

  const applied: CalculatedSurcharges = resolved.map((s) => ({
    code: s.code,
    name: s.name,
    nameKo: s.nameKo ?? undefined,
    chargeType: s.chargeType,
    amount: s.amount,
    appliedAmount:
      s.chargeType === 'rate' ? Math.round((intlBase * s.amount) / 100) : Math.round(s.amount),
    sourceUrl: s.sourceUrl ?? undefined,
  }));

  return {
    total: applied.reduce((sum, s) => sum + s.appliedAmount, 0),
    applied,
  };
};

/**
 * Maps the surcharge API's snake_case rows onto QuoteInput's shape. Returns
 * undefined for an empty list, matching the optional field.
 */
export const toQuoteSurcharges = (
  rows: readonly ResolvedSurcharge[],
): QuoteInput['resolvedSurcharges'] =>
  rows.length > 0
    ? rows.map((s) => ({
        code: s.code,
        name: s.name,
        nameKo: s.name_ko,
        chargeType: s.charge_type,
        amount: s.amount,
        sourceUrl: s.source_url,
      }))
    : undefined;
