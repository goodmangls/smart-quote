import { calcAddonFee, normalizeFedexRates } from '../addon-utils';
import type { AddonRate } from '@/api/addonRateApi';
import { calculateQuote } from '@/features/quote/services/calculationService';
import type { QuoteInput } from '@/types';
import fixtures from '../../../shared/test-fixtures/calculation-parity.json';

/**
 * FedExAddOnPanel prices an option with calcAddonFee over normalizeFedexRates,
 * while the quote total (and the saved quote, via Ruby) uses the calculator.
 * The panel must show the same fee the quote charges, so the normalizer may not
 * drop fields the fee formula reads.
 */
describe('normalizeFedexRates', () => {
  const fixture = fixtures.fixtures.find((f) => f.name === 'fedex_db_percent_row_bills_minimum')!;
  const input = fixture.input as unknown as QuoteInput;
  const dbRates = input.resolvedAddonRates as unknown as AddonRate[];

  it('keeps ratePercent from a DB row', () => {
    const spu = normalizeFedexRates(dbRates).find((r) => r.code === 'SPU')!;

    expect(spu.ratePercent).toBe(2);
  });

  it('prices a DB option in the panel exactly as the quote charges it', () => {
    const spu = normalizeFedexRates(dbRates).find((r) => r.code === 'SPU')!;
    const result = calculateQuote(input);
    const charged = result.breakdown.carrierAddOnDetails!.find((d) => d.code === 'SPU')!;

    expect(calcAddonFee(spu, result.billableWeight, 0)).toBe(charged.amount);
    expect(charged.amount).toBe(120000);
  });
});
