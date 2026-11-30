import { render, screen, fireEvent } from '@testing-library/react';
import { ZoneUnavailableNotice } from '../ZoneUnavailableNotice';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en', setLanguage: vi.fn() }),
}));

describe('ZoneUnavailableNotice', () => {
  it('offers the carriers that can quote the destination', () => {
    const onSwitch = vi.fn();
    render(
      <ZoneUnavailableNotice
        carrier='UPS'
        country='FJ'
        alternatives={['DHL', 'FEDEX']}
        onSwitchCarrier={onSwitch}
      />,
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['DHL', 'FedEx']);

    fireEvent.click(buttons[1]);
    expect(onSwitch).toHaveBeenCalledWith('FEDEX');
  });

  it('points to the operations team when no carrier can quote it', () => {
    render(
      <ZoneUnavailableNotice carrier='UPS' country='XX' alternatives={[]} onSwitchCarrier={vi.fn()} />,
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText('zone.unavailable.noneAvailable')).toBeInTheDocument();
  });
});
