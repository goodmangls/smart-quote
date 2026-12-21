import { render, screen } from '@testing-library/react';
import { UpsAddOnPanel } from '../UpsAddOnPanel';
import { DhlAddOnPanel } from '../DhlAddOnPanel';
import { FedExAddOnPanel } from '../FedExAddOnPanel';
import { calculateUpsAddOnCosts } from '@/features/quote/services/upsAddonCalculator';
import { calculateDhlAddOnCosts } from '@/features/quote/services/dhlAddonCalculator';
import { calculateFedexAddOnCosts } from '@/features/quote/services/fedexAddonCalculator';
import { Incoterm, PackingType } from '@/types';
import type { CargoItem, QuoteInput } from '@/types';
import type { AddonRate } from '@/api/addonRateApi';

/**
 * The three add-on panels compute their own "+N KRW" total instead of calling the
 * service calculators that price the quote. These tests hold the panel total to
 * the calculator total, so the figure an admin sees next to the add-ons is the
 * figure the quote uses. The panels now call those calculators; before roadmap M0-2
 * they re-implemented them and the DB-row and FedEx cases below disagreed.
 */

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', setLanguage: vi.fn(), t: (k: string) => k }),
}));

// EAS/RAS lookup fetches a 40k-row JSON; nothing here depends on it.
vi.mock('@/config/ups_eas_lookup', () => ({
  preloadEasData: vi.fn(),
  lookupEasSurcharge: vi.fn(() => Promise.resolve(null)),
}));

const SMALL: CargoItem = { id: 's', length: 30, width: 30, height: 30, weight: 10, quantity: 1 };
// Heavy and long enough to trip UPS AHS and DHL OSP/OWT on any rule set below.
const LARGE: CargoItem = { id: 'l', length: 130, width: 90, height: 60, weight: 75, quantity: 2 };

const BILLABLE = 23.5;
const FSC = 41.75;

/** The pill reads "+1,234.5 KRW"; render the expected total the same way. */
const pill = (total: number) => `+${total.toLocaleString()} KRW`;
// The FedEx declared-value line also reads "+N KRW"; the header pill renders first.
const panelPill = () => screen.queryAllByText(/^\+[\d,.]+ KRW$/)[0]?.textContent ?? '+0 KRW';

const baseInput = (overrides: Partial<QuoteInput>): QuoteInput =>
  ({
    originCountry: 'KR',
    destinationCountry: 'JP',
    destinationZip: '',
    incoterm: Incoterm.DAP,
    packingType: PackingType.NONE,
    items: [SMALL],
    marginPercent: 15,
    dutyTaxEstimate: 0,
    exchangeRate: 1400,
    fscPercent: FSC,
    ...overrides,
  }) as QuoteInput;

const dbRow = (overrides: Partial<AddonRate>): AddonRate => ({
  id: 1,
  code: 'X',
  carrier: 'UPS',
  nameEn: 'X',
  nameKo: 'X',
  description: null,
  chargeType: 'fixed',
  unit: 'shipment',
  amount: 0,
  perKgRate: null,
  ratePercent: null,
  minAmount: null,
  fscApplicable: true,
  autoDetect: false,
  selectable: false,
  condition: null,
  detectRules: null,
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  sourceUrl: null,
  sortOrder: 0,
  ...overrides,
});

// ─── UPS ─────────────────────────────────────────────────────────────────────

interface UpsCase {
  name: string;
  items: CargoItem[];
  selected: string[];
  destinationCountry: string;
  incoterm?: Incoterm;
  packingType?: PackingType;
  dbRates?: AddonRate[];
}

const renderUps = (c: UpsCase) =>
  render(
    <UpsAddOnPanel
      selectedAddOns={c.selected}
      onAddOnsChange={vi.fn()}
      items={c.items}
      packingType={c.packingType ?? PackingType.NONE}
      billableWeight={BILLABLE}
      fscPercent={FSC}
      isMobileView={false}
      incoterm={c.incoterm ?? Incoterm.DAP}
      dbRates={c.dbRates}
      destinationCountry={c.destinationCountry}
    />,
  );

const upsTotal = (c: UpsCase) =>
  calculateUpsAddOnCosts(
    baseInput({
      items: c.items,
      upsAddOns: c.selected,
      destinationCountry: c.destinationCountry,
      incoterm: c.incoterm ?? Incoterm.DAP,
      packingType: c.packingType ?? PackingType.NONE,
      resolvedAddonRates: c.dbRates,
    }),
    BILLABLE,
    FSC,
  ).total;

const UPS_CASES: UpsCase[] = [
  { name: 'fixed fee and surge only (JP)', items: [SMALL], selected: [], destinationCountry: 'JP' },
  { name: 'Middle East surge (AE)', items: [SMALL], selected: [], destinationCountry: 'AE' },
  { name: 'AHS auto-detected on large pieces', items: [LARGE], selected: [], destinationCountry: 'US' },
  { name: 'AHS from wooden-box packing', items: [SMALL], selected: [], destinationCountry: 'US', packingType: PackingType.WOODEN_BOX },
  { name: 'DDP service fee', items: [SMALL], selected: [], destinationCountry: 'US', incoterm: Incoterm.DDP },
  { name: 'remote and extended area by weight', items: [SMALL], selected: ['RMT', 'EXT'], destinationCountry: 'US' },
  { name: 'per-carton ADC over several pieces', items: [SMALL, { ...SMALL, id: 's2', quantity: 3 }], selected: ['ADC'], destinationCountry: 'US' },
  { name: 'stale manual SEF selection is ignored', items: [SMALL], selected: ['SEF'], destinationCountry: 'JP' },
];

describe('UPS add-on panel total matches the quote calculator', () => {
  it.each(UPS_CASES)('$name', (c) => {
    renderUps(c);
    expect(panelPill()).toBe(pill(upsTotal(c)));
  });

  it('uses DB rules when a DB AHS row auto-detects', () => {
    const c: UpsCase = {
      name: 'db',
      items: [{ ...SMALL, weight: 30 }],
      selected: [],
      destinationCountry: 'US',
      dbRates: [
        dbRow({
          code: 'AHS',
          chargeType: 'per_carton',
          unit: 'carton',
          amount: 25_000,
          autoDetect: true,
          detectRules: { weight_threshold: 20, max_longest: 122, max_second: 76, packing_types: [] },
        }),
      ],
    };
    renderUps(c);
    expect(panelPill()).toBe(pill(upsTotal(c)));
  });

  // A DB row whose rules exist but whose autoDetect flag is off: the calculator
  // follows the rules (quote 28,642 on this input), the old panel fell back to the
  // hardcoded 25kg rule and showed only the processing fee.
  it('follows DB AHS rules even when the row is not flagged autoDetect', () => {
    const c: UpsCase = {
      name: 'db-rules-no-flag',
      items: [{ ...SMALL, weight: 22 }],
      selected: [],
      destinationCountry: 'US',
      dbRates: [
        dbRow({
          code: 'AHS',
          chargeType: 'per_carton',
          unit: 'carton',
          amount: 25_000,
          autoDetect: false,
          detectRules: { weight_threshold: 20 },
        }),
      ],
    };
    renderUps(c);
    expect(panelPill()).toBe(pill(upsTotal(c)));
    expect(screen.getByText(/auto-detected: 1 cartons/)).toBeInTheDocument();
  });
});

// ─── DHL ─────────────────────────────────────────────────────────────────────

interface DhlCase {
  name: string;
  items: CargoItem[];
  selected: string[];
  declaredValue?: number;
  dbRates?: AddonRate[];
}

const renderDhl = (c: DhlCase) =>
  render(
    <DhlAddOnPanel
      selectedAddOns={c.selected}
      onAddOnsChange={vi.fn()}
      declaredValue={c.declaredValue}
      onDeclaredValueChange={vi.fn()}
      items={c.items}
      packingType={PackingType.NONE}
      billableWeight={BILLABLE}
      fscPercent={FSC}
      isMobileView={false}
      dbRates={c.dbRates}
    />,
  );

const dhlTotal = (c: DhlCase) =>
  calculateDhlAddOnCosts(
    baseInput({ items: c.items, dhlAddOns: c.selected, dhlDeclaredValue: c.declaredValue, resolvedAddonRates: c.dbRates }),
    BILLABLE,
    FSC,
  ).total;

const DHL_CASES: DhlCase[] = [
  { name: 'nothing selected, nothing detected', items: [SMALL], selected: [] },
  { name: 'oversize and overweight auto-detected', items: [LARGE], selected: [] },
  { name: 'remote area by weight', items: [SMALL], selected: ['RMT'] },
  { name: 'insurance at the minimum', items: [SMALL], selected: ['INS'], declaredValue: 100 },
  { name: 'insurance on declared value', items: [SMALL], selected: ['INS'], declaredValue: 5_000_000 },
  { name: 'per-piece IRR over several pieces', items: [SMALL, { ...SMALL, id: 's2', quantity: 4 }], selected: ['IRR'] },
];

describe('DHL add-on panel total matches the quote calculator', () => {
  it.each(DHL_CASES)('$name', (c) => {
    renderDhl(c);
    expect(panelPill()).toBe(pill(dhlTotal(c)));
  });

  it('uses DB rules when DB OSP/OWT rows auto-detect', () => {
    const c: DhlCase = {
      name: 'db',
      items: [{ ...SMALL, length: 95, weight: 50 }],
      selected: [],
      dbRates: [
        dbRow({ code: 'OSP', carrier: 'DHL', chargeType: 'per_piece', unit: 'piece', amount: 40_000, autoDetect: true, detectRules: { max_longest: 90, max_second: 80 } }),
        dbRow({ code: 'OWT', carrier: 'DHL', chargeType: 'per_piece', unit: 'piece', amount: 50_000, autoDetect: true, detectRules: { weight_threshold: 40 } }),
      ],
    };
    renderDhl(c);
    expect(panelPill()).toBe(pill(dhlTotal(c)));
  });

  // Same gap as UPS: rules on the row, autoDetect off. Quote 40,000 + FSC, old panel 0.
  it('follows DB OSP rules even when the row is not flagged autoDetect', () => {
    const c: DhlCase = {
      name: 'db-rules-no-flag',
      items: [{ ...SMALL, length: 80 }],
      selected: [],
      dbRates: [
        dbRow({ code: 'OSP', carrier: 'DHL', chargeType: 'per_piece', unit: 'piece', amount: 40_000, autoDetect: false, detectRules: { max_longest: 70 } }),
      ],
    };
    renderDhl(c);
    expect(panelPill()).toBe(pill(dhlTotal(c)));
    expect(screen.getByText(/Oversize Piece \(OSP\)/)).toBeInTheDocument();
  });
});

// ─── FedEx ───────────────────────────────────────────────────────────────────

interface FedexCase {
  name: string;
  items: CargoItem[];
  selected: string[];
  declaredValue: number;
  destinationCountry?: string;
}

const renderFedex = (c: FedexCase) =>
  render(
    <FedExAddOnPanel
      selectedAddOns={c.selected}
      onAddOnsChange={vi.fn()}
      declaredValue={c.declaredValue}
      onDeclaredValueChange={vi.fn()}
      items={c.items}
      packingType={PackingType.NONE}
      billableWeight={BILLABLE}
      fscPercent={FSC}
      isMobileView={false}
      destinationCountry={c.destinationCountry ?? 'JP'}
    />,
  );

const fedexTotal = (c: FedexCase) =>
  calculateFedexAddOnCosts(
    baseInput({
      items: c.items,
      fedexAddOns: c.selected,
      fedexDeclaredValue: c.declaredValue,
      destinationCountry: c.destinationCountry ?? 'JP',
    }),
    BILLABLE,
    FSC,
  ).total;

// Before M0-2 the panel added selected fees without FSC and left auto-detected
// fees (non-standard handling, US import fee) out of its total. On the US case
// below that was 177,000 against a quote of 790,896.
describe('FedEx add-on panel total matches the quote calculator', () => {
  it.each<FedexCase>([
    { name: 'nothing selected, nothing detected, no declared value', items: [SMALL], selected: [], declaredValue: 0 },
    { name: 'declared value fee above 115,000', items: [SMALL], selected: [], declaredValue: 2_000_000 },
    { name: 'selected fee carries FSC', items: [SMALL], selected: ['DGA'], declaredValue: 0 },
    { name: 'US import fee auto-applied', items: [SMALL], selected: [], declaredValue: 0, destinationCountry: 'US' },
    { name: 'non-standard handling auto-detected, DG selected, US', items: [{ ...LARGE, quantity: 1 }], selected: ['DGA'], declaredValue: 0, destinationCountry: 'US' },
    { name: 'dry ice waived with dangerous goods', items: [SMALL], selected: ['DIC', 'DGA'], declaredValue: 0 },
  ])('$name', (c) => {
    renderFedex(c);
    expect(panelPill()).toBe(pill(fedexTotal(c)));
  });
});
