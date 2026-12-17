import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SurchargeManagementWidget } from '../SurchargeManagementWidget';
import { createSurcharge } from '@/api/surchargeApi';
import { ApiError } from '@/api/apiClient';

const toast = vi.hoisted(() => vi.fn());
vi.mock('@/components/ui/Toast', () => ({ useToast: () => ({ toast }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));
vi.mock('@/api/surchargeApi', () => ({
  getSurcharges: vi.fn().mockResolvedValue({ surcharges: [] }),
  createSurcharge: vi.fn().mockResolvedValue({}),
  updateSurcharge: vi.fn(),
  deleteSurcharge: vi.fn(),
}));

const submitWithZone = (zone: string) => {
  render(<SurchargeManagementWidget />);
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  fireEvent.change(screen.getByLabelText(/^Code/), { target: { value: 'WAR' } });
  fireEvent.change(screen.getByLabelText(/^Name \(EN\)/), { target: { value: 'War Risk' } });
  fireEvent.change(screen.getByLabelText('Zone'), { target: { value: zone } });
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
};

describe('SurchargeManagementWidget zone input', () => {
  beforeEach(() => vi.clearAllMocks());

  it('refuses a zone list that does not fit instead of cutting it short', () => {
    submitWithZone('Z1,Z2,Z3,Z4');

    expect(screen.getByLabelText('Zone')).not.toHaveAttribute('maxlength');
    expect(screen.getByLabelText('Zone')).toHaveValue('Z1,Z2,Z3,Z4');
    expect(toast).toHaveBeenCalledWith('error', expect.stringContaining('10 characters'));
    expect(createSurcharge).not.toHaveBeenCalled();
  });

  it('shows why the server refused the surcharge', async () => {
    vi.mocked(createSurcharge).mockRejectedValueOnce(new ApiError(422, 'Zone Z99 is not a UPS zone'));
    submitWithZone('Z5,Z99');

    await waitFor(() => expect(toast).toHaveBeenCalledWith('error', 'Zone Z99 is not a UPS zone'));
  });

  it('saves a list that fits', async () => {
    submitWithZone('Z1,Z2,Z3');

    await waitFor(() =>
      expect(createSurcharge).toHaveBeenCalledWith(expect.objectContaining({ zone: 'Z1,Z2,Z3' })),
    );
  });
});
