/**
 * FSC (Fuel Surcharge) historical rate data with localStorage persistence.
 *
 * UPS: weekly updates (every Monday)
 * DHL: monthly updates (1st of each month)
 */

export interface FscHistoryEntry {
  date: string; // YYYY-MM-DD for UPS (weekly), YYYY-MM for DHL (monthly)
  rate: number; // percentage value, e.g. 38.5 means 38.5%
}

export interface FscHistoryData {
  ups: FscHistoryEntry[];
  dhl: FscHistoryEntry[];
  fedex: FscHistoryEntry[];
}

const STORAGE_KEY = 'fsc_history';

/** Default seed data from UPS / DHL official pages */
export const DEFAULT_FSC_HISTORY: FscHistoryData = {
  ups: [
    { date: '2026-01-05', rate: 29.0 },
    { date: '2026-01-12', rate: 28.5 },
    { date: '2026-01-19', rate: 28.25 },
    { date: '2026-01-26', rate: 28.25 },
    { date: '2026-02-02', rate: 30.25 },
    { date: '2026-02-09', rate: 30.75 },
    { date: '2026-02-16', rate: 30.25 },
    { date: '2026-02-23', rate: 30.25 },
    { date: '2026-03-02', rate: 32.0 },
    { date: '2026-03-09', rate: 33.25 },
    { date: '2026-03-16', rate: 38.5 },
    { date: '2026-03-23', rate: 41.75 },
    { date: '2026-03-30', rate: 46.25 },
    { date: '2026-04-06', rate: 46.0 },
    { date: '2026-04-13', rate: 46.75 },
    { date: '2026-04-20', rate: 47.5 },
    { date: '2026-04-27', rate: 45.5 },
    { date: '2026-05-04', rate: 47.25 },
    { date: '2026-05-11', rate: 49.25 },
    { date: '2026-05-18', rate: 49.5 },
    { date: '2026-05-25', rate: 50.25 },
    { date: '2026-06-01', rate: 50.25 },
    { date: '2026-06-08', rate: 43.25 },
    { date: '2026-06-15', rate: 43.75 },
    { date: '2026-06-22', rate: 42.25 },
    { date: '2026-06-29', rate: 39.25 },
    { date: '2026-07-06', rate: 39.0 },
    { date: '2026-07-13', rate: 39.25 },
    { date: '2026-07-20', rate: 40.5 },
    { date: '2026-07-27', rate: 44.75 },
    { date: '2026-08-03', rate: 46.25 },
    { date: '2026-08-10', rate: 46.75 },
    { date: '2026-08-17', rate: 44.25 },
    { date: '2026-08-24', rate: 47.0 },
    { date: '2026-08-31', rate: 48.25 },
    { date: '2026-09-07', rate: 46.75 },
    { date: '2026-09-14', rate: 49.75 },
    { date: '2026-09-21', rate: 52.5 },
    { date: '2026-09-28', rate: 53.75 },
    { date: '2026-10-05', rate: 52.0 },
    { date: '2026-10-12', rate: 52.5 },
    { date: '2026-10-19', rate: 52.5 },
    { date: '2026-11-02', rate: 54.25 },
    { date: '2026-11-16', rate: 49.75 },
    { date: '2026-11-23', rate: 49.25 },
    { date: '2026-11-30', rate: 46.5 },
    { date: '2026-12-07', rate: 44.0 },
    { date: '2026-12-14', rate: 42.5 },
    { date: '2026-12-21', rate: 39.75 },
  ],
  dhl: [
    { date: '2026-01', rate: 30.0 },
    { date: '2026-02', rate: 28.75 },
    { date: '2026-03', rate: 30.5 },
    { date: '2026-04-01', rate: 39.0 },
    { date: '2026-04-13', rate: 46.0 },
    { date: '2026-04-20', rate: 47.75 },
    { date: '2026-04-27', rate: 48.0 },
    { date: '2026-05-04', rate: 47.0 },
    { date: '2026-05-11', rate: 46.75 },
    { date: '2026-05-18', rate: 47.25 },
    { date: '2026-05-25', rate: 47.75 },
    { date: '2026-06-01', rate: 48.75 },
    { date: '2026-06-08', rate: 48.75 },
    { date: '2026-06-15', rate: 47.0 },
    { date: '2026-06-22', rate: 45.25 },
    { date: '2026-06-29', rate: 42.75 },
    { date: '2026-07-06', rate: 40.75 },
    { date: '2026-07-13', rate: 39.75 },
    { date: '2026-07-20', rate: 38.5 },
    { date: '2026-07-27', rate: 38.75 },
    { date: '2026-08-03', rate: 38.25 },
    { date: '2026-08-10', rate: 40.25 },
    { date: '2026-08-17', rate: 42.0 },
    { date: '2026-08-24', rate: 42.5 },
    { date: '2026-08-31', rate: 43.25 },
    { date: '2026-09-07', rate: 43.5 },
    { date: '2026-09-14', rate: 43.75 },
    { date: '2026-09-21', rate: 45.0 },
    { date: '2026-09-28', rate: 46.25 },
    { date: '2026-10-05', rate: 48.0 },
    { date: '2026-10-12', rate: 49.0 },
    { date: '2026-10-19', rate: 49.75 },
    { date: '2026-11-02', rate: 49.5 },
    { date: '2026-11-16', rate: 50.0 },
    { date: '2026-11-23', rate: 49.25 },
    { date: '2026-11-30', rate: 48.0 },
    { date: '2026-12-07', rate: 45.75 },
    { date: '2026-12-14', rate: 44.0 },
    { date: '2026-12-21', rate: 41.75 },
  ],
  fedex: [
    { date: '2026-07-20', rate: 39.75 },
    { date: '2026-07-27', rate: 44.0 },
    { date: '2026-08-03', rate: 45.5 },
    { date: '2026-08-10', rate: 46.0 },
    { date: '2026-08-17', rate: 43.5 },
    { date: '2026-08-24', rate: 46.5 },
    { date: '2026-08-31', rate: 47.75 },
    { date: '2026-09-07', rate: 46.0 },
    { date: '2026-09-14', rate: 49.0 },
    { date: '2026-09-21', rate: 51.75 },
    { date: '2026-09-28', rate: 53.25 },
    { date: '2026-10-05', rate: 51.25 },
    { date: '2026-10-12', rate: 51.75 },
    { date: '2026-10-19', rate: 51.75 },
    { date: '2026-11-02', rate: 53.5 },
    { date: '2026-11-16', rate: 49.0 },
    { date: '2026-11-23', rate: 48.5 },
    { date: '2026-11-30', rate: 45.75 },
    { date: '2026-12-07', rate: 43.25 },
    { date: '2026-12-14', rate: 41.75 },
    { date: '2026-12-21', rate: 41.75 },
  ],
};

function isValidEntry(e: unknown): e is FscHistoryEntry {
  if (typeof e !== 'object' || e === null) return false;
  const entry = e as Record<string, unknown>;
  return (
    typeof entry.date === 'string' &&
    entry.date.length > 0 &&
    typeof entry.rate === 'number' &&
    isFinite(entry.rate) &&
    entry.rate >= 0
  );
}

type FscCarrier = keyof FscHistoryData;

function mergeWithDefaultHistory(carrier: FscCarrier, entries: unknown[]): FscHistoryEntry[] {
  const byDate = new Map<string, FscHistoryEntry>();
  for (const entry of DEFAULT_FSC_HISTORY[carrier]) {
    byDate.set(entry.date, structuredClone(entry));
  }
  for (const entry of entries.filter(isValidEntry)) {
    byDate.set(entry.date, entry);
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/** Load FSC history from localStorage, falling back to default seed data. */
export function loadFscHistory(): FscHistoryData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FscHistoryData;
      if (Array.isArray(parsed.ups) && Array.isArray(parsed.dhl)) {
        return {
          ups: mergeWithDefaultHistory('ups', parsed.ups),
          dhl: mergeWithDefaultHistory('dhl', parsed.dhl),
          fedex: mergeWithDefaultHistory('fedex', Array.isArray(parsed.fedex) ? parsed.fedex : []),
        };
      }
    }
  } catch {
    // corrupted data — fall through to default
  }
  return structuredClone(DEFAULT_FSC_HISTORY);
}

/** Persist FSC history to localStorage. */
export function saveFscHistory(data: FscHistoryData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Add a new entry to the given carrier's history (sorted by date). */
export function addFscEntry(
  data: FscHistoryData,
  carrier: 'ups' | 'dhl' | 'fedex',
  entry: FscHistoryEntry,
): FscHistoryData {
  const updated = structuredClone(data);
  // Remove duplicate date if exists
  updated[carrier] = updated[carrier].filter((e) => e.date !== entry.date);
  updated[carrier].push(entry);
  updated[carrier].sort((a, b) => a.date.localeCompare(b.date));
  return updated;
}

/** Remove an entry by date from the given carrier's history. */
export function removeFscEntry(
  data: FscHistoryData,
  carrier: 'ups' | 'dhl' | 'fedex',
  date: string,
): FscHistoryData {
  const updated = structuredClone(data);
  updated[carrier] = updated[carrier].filter((e) => e.date !== date);
  return updated;
}
