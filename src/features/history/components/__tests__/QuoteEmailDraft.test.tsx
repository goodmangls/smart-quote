import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ToastProvider } from '@/components/ui/Toast';
import * as quoteApi from '@/api/quoteApi';
import type { QuoteDetail } from '@/types';
import en from '@/i18n/locales/en.json';
import { QuoteHistoryPage } from '../QuoteHistoryPage';

vi.mock('@/api/quoteApi', () => ({
  listQuotes: vi.fn(),
  getQuote: vi.fn(),
  deleteQuote: vi.fn(),
  exportQuotes: vi.fn(),
  updateQuoteStatus: vi.fn(),
  sendQuoteEmail: vi.fn(),
}));
vi.mock('@/api/shareApi', () => ({ createShareLink: vi.fn() }));
vi.mock('@/lib/intercom', () => ({ showNewMessage: vi.fn() }));
// The table is not under test; one button is enough to open the detail.
vi.mock('../QuoteHistoryTable', () => ({
  QuoteHistoryTable: ({ onView }: { onView: (id: number) => void }) => (
    <>
      <button onClick={() => onView(7)}>open quote</button>
      <button onClick={() => onView(8)}>open other quote</button>
    </>
  ),
}));

const t = (key: string) => (en as Record<string, string>)[key];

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

const typeDraft = async () => {
  const user = userEvent.setup();
  render(
    <LanguageProvider>
      <ToastProvider>
        <QuoteHistoryPage />
      </ToastProvider>
    </LanguageProvider>,
  );
  await user.click(screen.getByText('open quote'));
  await user.click(await screen.findByRole('button', { name: t('history.detail.emailLabel') }));
  await user.type(screen.getByPlaceholderText(t('history.email.to')), 'a@b.co');
  await user.type(screen.getByPlaceholderText(t('history.email.message')), 'hello');
  return user;
};

describe('unsent quote email', () => {
  beforeEach(() => {
    vi.mocked(quoteApi.listQuotes).mockResolvedValue({
      quotes: [],
      pagination: { totalCount: 0, totalPages: 0, currentPage: 1, perPage: 20 },
    });
    vi.mocked(quoteApi.getQuote).mockImplementation(async (id) => ({ ...quote, id }));
  });

  it('comes back when the quote is reopened after the chat closed it', async () => {
    const user = await typeDraft();
    await user.click(screen.getByRole('button', { name: t('history.detail.askLabel') }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByText('open quote'));
    expect(await screen.findByPlaceholderText(t('history.email.to'))).toHaveValue('a@b.co');
    expect(screen.getByPlaceholderText(t('history.email.message'))).toHaveValue('hello');
  });

  it('is kept per quote', async () => {
    const user = await typeDraft();
    await user.click(screen.getByRole('button', { name: t('history.detail.askLabel') }));
    await user.click(screen.getByText('open other quote'));
    await user.click(await screen.findByRole('button', { name: t('history.detail.emailLabel') }));
    await user.type(screen.getByPlaceholderText(t('history.email.to')), 'x@y.co');
    await user.click(screen.getByRole('button', { name: t('history.detail.askLabel') }));
    await user.click(screen.getByText('open quote'));
    expect(await screen.findByPlaceholderText(t('history.email.to'))).toHaveValue('a@b.co');
  });

  it('is discarded when the user closes the quote', async () => {
    const user = await typeDraft();
    await user.keyboard('{Escape}');
    await user.click(screen.getByText('open quote'));
    await screen.findByRole('dialog');
    expect(screen.queryByPlaceholderText(t('history.email.to'))).toBeNull();
  });

  it('does not come back once it was sent', async () => {
    vi.mocked(quoteApi.sendQuoteEmail).mockResolvedValue(undefined as never);
    const user = await typeDraft();
    await user.click(screen.getByRole('button', { name: t('history.email.send') }));
    await screen.findByText(t('history.email.sent'));
    // The "Sent!" state resets after 2s; sent text must not become a draft then.
    await waitForElementToBeRemoved(() => screen.queryByText(t('history.email.sent')), {
      timeout: 4000,
    });
    await user.click(screen.getByRole('button', { name: t('history.detail.askLabel') }));
    await user.click(screen.getByText('open quote'));
    await screen.findByRole('dialog');
    expect(screen.queryByPlaceholderText(t('history.email.to'))).toBeNull();
  }, 15_000);
});
