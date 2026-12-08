import { carriersWithZone } from '../zoneAvailability';

describe('carriersWithZone', () => {
  it('lists every carrier whose official zone table has the destination', () => {
    expect(carriersWithZone('US')).toEqual(['UPS', 'DHL', 'FEDEX']);
  });

  it('leaves out a carrier that has no zone for the destination', () => {
    // Fiji: in the DHL and FedEx tables, absent from UPS.
    expect(carriersWithZone('FJ')).toEqual(['DHL', 'FEDEX']);
  });

  it('returns an empty list when no carrier serves the destination', () => {
    expect(carriersWithZone('XX')).toEqual([]);
  });
});
