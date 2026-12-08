import { determineUpsZone, determineDhlZone, determineFedexZone } from './calculationService';

export type ZoneCarrier = 'UPS' | 'DHL' | 'FEDEX';

const ZONE_RESOLVERS: Record<ZoneCarrier, (country: string) => unknown> = {
  UPS: determineUpsZone,
  DHL: determineDhlZone,
  FEDEX: determineFedexZone,
};

/** Display order of the carriers everywhere in the calculator. */
const CARRIER_ORDER: readonly ZoneCarrier[] = ['UPS', 'DHL', 'FEDEX'];

/**
 * Carriers whose official zone table lists the destination. There is no
 * fallback zone, so a carrier missing here cannot quote the country at all.
 */
export function carriersWithZone(country: string): ZoneCarrier[] {
  return CARRIER_ORDER.filter((carrier) => ZONE_RESOLVERS[carrier](country) !== null);
}
