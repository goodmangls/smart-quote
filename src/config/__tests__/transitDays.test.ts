import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CARRIER_METADATA } from '@/config/carrier_metadata';
import { TRANSIT_TIMES } from '@/config/rates';

// One promise per carrier. The quote hero (TRANSIT_TIMES), the comparison
// columns (CARRIER_METADATA) and the saved quote / PDF / share link (Ruby
// Constants::Rates::TRANSIT_DAYS) used to disagree — UPS showed 2-4 in the hero
// and 2-5 beside it, and DHL saved as 3-7. The shared fixture is the contract;
// spec/lib/transit_days_parity_spec.rb asserts the Ruby side against it.
const fixture = JSON.parse(
  readFileSync(resolve(__dirname, '../../../shared/test-fixtures/transit-days.json'), 'utf8'),
) as Record<'UPS' | 'DHL' | 'FEDEX', { min: number; max: number }>;

const CARRIERS = ['UPS', 'DHL', 'FEDEX'] as const;

describe('carrier transit days', () => {
  it.each(CARRIERS)('%s comparison metadata matches the shared fixture', (carrier) => {
    expect({
      min: CARRIER_METADATA[carrier].transitDaysMin,
      max: CARRIER_METADATA[carrier].transitDaysMax,
    }).toEqual(fixture[carrier]);
  });

  it.each(CARRIERS)('%s hero transit text shows the same range', (carrier) => {
    const { min, max } = fixture[carrier];
    expect(TRANSIT_TIMES[carrier]).toBe(`${min}-${max} Business Days`);
  });
});
