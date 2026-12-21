import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SEOUL_PICKUP_ZONES } from '@/config/options';

// The calculator's pickup selector and the partner API (which picks a zone from
// the pickup address) must charge the same fee for the same district. The shared
// fixture is the contract; spec/lib/seoul_pickup_parity_spec.rb asserts Ruby.
const fixture = JSON.parse(
  readFileSync(resolve(__dirname, '../../../shared/test-fixtures/seoul-pickup-zones.json'), 'utf8'),
) as { zones: { districts: string[]; districtsEn: string[]; cost: number }[] };

describe('Seoul pickup zones', () => {
  it('match the shared fixture', () => {
    expect(
      SEOUL_PICKUP_ZONES.map(({ districts, districtsEn, cost }) => ({ districts, districtsEn, cost })),
    ).toEqual(fixture.zones);
  });
});
