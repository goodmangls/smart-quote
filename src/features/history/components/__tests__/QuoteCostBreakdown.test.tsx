import { render, screen } from '@testing-library/react';
import { QuoteCostBreakdown } from '../QuoteCostBreakdown';
import type { CostBreakdown } from '@/types';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));

const breakdown = (surcharge: object): CostBreakdown => ({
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
  appliedSurcharges: [surcharge] as CostBreakdown['appliedSurcharges'],
});

describe('QuoteCostBreakdown surcharge lines', () => {
  it('shows the declared rate and the billed KRW', () => {
    render(
      <QuoteCostBreakdown
        breakdown={breakdown({ code: 'EBS', name: 'EBS', chargeType: 'rate', amount: 12.5, appliedAmount: 82337 })}
      />,
    );

    expect(screen.getByText(/EBS \(12\.5%\)/)).toBeInTheDocument();
    expect(screen.getByText(/82,337/)).toBeInTheDocument();
  });

  it('reads the billed KRW from quotes saved before appliedAmount existed', () => {
    render(
      <QuoteCostBreakdown
        breakdown={breakdown({ code: 'EBS', name: 'EBS', chargeType: 'rate', amount: 82337 })}
      />,
    );

    expect(screen.getByText(/82,337/)).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });
});
