import { render, screen } from '@testing-library/react';
import { CostBreakdownCard } from '../CostBreakdownCard';
import type { QuoteResult } from '@/types';

let mockLanguage: 'en' | 'ko' = 'en';

const dictionaries = {
  en: {
    'quote.logisticsCost': 'Logistics Cost Breakdown',
    'quote.cost.freight': 'Freight Cost',
    'quote.cost.baseRate': 'Base Rate',
    'quote.cost.freightTotal': 'Freight Total',
    'quote.cost.addOns': 'Add-ons',
    'quote.cost.carrierAddOns': '{carrier} Add-ons',
    'quote.cost.toggleCurrency': 'Toggle currency',
    'quote.cost.internal': 'Internal',
    'quote.cost.plusFsc': '+FSC',
    'quote.cost.addon.ihf': 'International Processing Fee',
    'quote.cost.addon.sgf': 'Surge Fee ({region})',
    'quote.cost.region.usAmericas': 'U.S. & Americas',
    'quote.finalPrice': 'Final Quote Price',
    'quote.approx': 'Approx.',
    'quote.disclaimer.customsTitle': 'Customs & Duties Disclaimer',
    'quote.disclaimer.customsBody': 'Quoted prices exclude destination duties.',
    'calc.costBasis.disclaimer': 'Prices include estimated surcharges.',
  },
  ko: {
    'quote.logisticsCost': '물류 비용 상세',
    'quote.cost.freight': '운송 비용',
    'quote.cost.baseRate': '기본 운임',
    'quote.cost.freightTotal': '운송비 합계',
    'quote.cost.addOns': '부가 비용',
    'quote.cost.carrierAddOns': '{carrier} 부가 서비스',
    'quote.cost.toggleCurrency': '통화 전환',
    'quote.cost.internal': '내부용',
    'quote.cost.plusFsc': '+FSC',
    'quote.cost.addon.ihf': '국제 처리 수수료',
    'quote.cost.addon.sgf': '급증수수료 ({region})',
    'quote.cost.region.usAmericas': '미국 및 미주',
    'quote.finalPrice': '최종 견적가',
    'quote.approx': '약',
    'quote.disclaimer.customsTitle': '관세 및 세금 안내',
    'quote.disclaimer.customsBody': '견적 금액에는 도착지 관세가 포함되지 않습니다.',
    'calc.costBasis.disclaimer': '예상 할증료가 포함됩니다.',
  },
} as const;

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    language: mockLanguage,
    setLanguage: vi.fn(),
    t: (key: string) => dictionaries[mockLanguage][key as keyof (typeof dictionaries)['en']] ?? key,
  }),
}));

const result: QuoteResult = {
  totalQuoteAmount: 123500,
  totalQuoteAmountUSD: 88.21,
  totalCostAmount: 100000,
  profitAmount: 10000,
  profitMargin: 8.1,
  currency: 'KRW',
  totalActualWeight: 4,
  totalVolumetricWeight: 4,
  billableWeight: 4,
  appliedZone: 'Z5/Americas',
  transitTime: '2-5 days',
  carrier: 'UPS',
  warnings: [],
  breakdown: {
    packingMaterial: 0,
    packingLabor: 0,
    packingFumigation: 0,
    handlingFees: 0,
    pickupInSeoul: 0,
    intlBase: 82931,
    intlFsc: 35868,
    intlWarRisk: 0,
    intlSurge: 4673,
    carrierAddOnTotal: 4673,
    carrierAddOnDetails: [
      {
        code: 'IHF',
        nameKo: '국제 처리 수수료',
        nameEn: 'International Processing Fee',
        amount: 3642,
        fscAmount: 0,
      },
      {
        code: 'SGF',
        nameKo: '급증수수료 (U.S. & Americas)',
        nameEn: 'Surge Fee (U.S. & Americas)',
        amount: 720,
        fscAmount: 311,
      },
    ],
    destDuty: 0,
    totalCost: 123500,
  },
};

const renderCard = () =>
  render(<CostBreakdownCard result={result} onMarginChange={vi.fn()} marginPercent={15} />);

describe('CostBreakdownCard carrier add-on localization', () => {
  it('does not render Korean carrier add-on names in English', () => {
    mockLanguage = 'en';
    renderCard();

    expect(screen.getByText('International Processing Fee (IHF)')).toBeInTheDocument();
    expect(screen.getByText('Surge Fee (U.S. & Americas) (SGF)')).toBeInTheDocument();
    expect(screen.queryByText(/국제 처리 수수료|급증수수료/)).not.toBeInTheDocument();
  });


});
