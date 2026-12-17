import { describe, it, expect, vi, beforeEach } from 'vitest';
import { jsPDF } from 'jspdf';
import { drawCostTable } from './pdfTables';
import type { QuoteResult } from '@/types';

const autoTable = vi.hoisted(() =>
  vi.fn((doc?: { lastAutoTable?: { finalY: number } }) => {
    if (doc) doc.lastAutoTable = { finalY: 100 };
  }),
);
vi.mock('jspdf-autotable', () => ({ default: autoTable }));

const resultWith = (surcharge: object) =>
  ({
    carrier: 'UPS',
    totalQuoteAmount: 1_000_000,
    totalQuoteAmountUSD: 1_000,
    breakdown: {
      packingMaterial: 0,
      packingLabor: 0,
      packingFumigation: 0,
      handlingFees: 0,
      pickupInSeoul: 0,
      intlBase: 658692,
      intlFsc: 0,
      intlWarRisk: 0,
      intlSurge: 82337,
      destDuty: 0,
      totalCost: 741029,
      appliedSurcharges: [surcharge],
    },
  }) as unknown as QuoteResult;

const surchargeRow = async (surcharge: object) => {
  await drawCostTable(new jsPDF(), resultWith(surcharge), 20, 'krw');
  const { body } = (autoTable.mock.lastCall as unknown as [unknown, { body: string[][] }])[1];
  return body.find(([label]) => label.includes('EBS'))!;
};

describe('drawCostTable surcharge lines', () => {
  beforeEach(() => autoTable.mockClear());

  it('prints the declared rate and the billed KRW', async () => {
    const [label, amount] = await surchargeRow({
      code: 'EBS', name: 'EBS', chargeType: 'rate', amount: 12.5, appliedAmount: 82337,
    });

    expect(label.trim()).toBe('EBS (12.5%)');
    expect(amount).toContain('82,337');
  });

  it('prints the billed KRW of quotes saved before appliedAmount existed', async () => {
    const [label, amount] = await surchargeRow({
      code: 'EBS', name: 'EBS', chargeType: 'rate', amount: 82337,
    });

    expect(label.trim()).toBe('EBS');
    expect(amount).toContain('82,337');
  });
});
