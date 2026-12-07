import { render, screen, fireEvent } from '@testing-library/react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/components/ui/Toast';
import type { QuoteDetail } from '@/types';
import { QuoteDetailModal } from '../QuoteDetailModal';

vi.mock('@/api/quoteApi', () => ({ updateQuoteStatus: vi.fn(), sendQuoteEmail: vi.fn() }));
vi.mock('@/api/shareApi', () => ({ createShareLink: vi.fn() }));
vi.mock('@/lib/intercom', () => ({ showNewMessage: vi.fn() }));

const quote = {
  id: 7,
  referenceNo: 'SQ-2026-0007',
  status: 'draft',
  notes: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  originCountry: 'KR',
  destinationCountry: 'US',
  destinationZip: '90001',
  domesticRegionCode: 'A',
  isJejuPickup: false,
  incoterm: 'DAP',
  packingType: 'NONE',
  marginPercent: 20,
  dutyTaxEstimate: 0,
  exchangeRate: 1300,
  fscPercent: 46.5,
  manualDomesticCost: null,
  manualPackingCost: null,
  overseasCarrier: 'UPS',
  items: [],
  totalQuoteAmount: 93_500,
  totalQuoteAmountUSD: 71.92,
  totalCostAmount: 80_000,
  profitAmount: 13_500,
  profitMargin: 14.4,
  billableWeight: 0.5,
  appliedZone: 'Z5',
  warnings: [],
  validityDate: null,
} as QuoteDetail;

const renderModal = (onClose = vi.fn()) =>
  render(
    <LanguageProvider>
      <ToastProvider>
        <QuoteDetailModal quote={quote} onClose={onClose} hideMargin />
      </ToastProvider>
    </LanguageProvider>,
  );

describe('QuoteDetailModal focus', () => {
  it('opens with focus on the close button, not on a status-change button', () => {
    // The status pills come first in DOM order; landing there would let a
    // reflexive Enter right after opening change the quote's status.
    renderModal();
    const close = screen.getByRole('button', { name: /close/i });
    expect(document.activeElement).toBe(close);
  });

  it('closes on Enter from the initial focus without touching the status', async () => {
    const onClose = vi.fn();
    renderModal(onClose);
    const { updateQuoteStatus } = await import('@/api/quoteApi');
    fireEvent.click(document.activeElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(updateQuoteStatus).not.toHaveBeenCalled();
  });

  it('closes when the chat opens, so the focus trap cannot block the messenger', async () => {
    const onClose = vi.fn();
    const { container } = renderModal(onClose);
    const { showNewMessage } = await import('@/lib/intercom');
    const ask = container.querySelector('.lucide-message-circle')?.closest('button');
    fireEvent.click(ask as HTMLElement);
    expect(showNewMessage).toHaveBeenCalledWith(expect.stringContaining('SQ-2026-0007'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
