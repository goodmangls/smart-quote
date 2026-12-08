import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import * as Sentry from '@/lib/errorReporting';
import {
  AmountCurrency,
  QuoteSummary,
  QuoteDetail,
  QuoteListParams,
  QuoteStatus,
  Pagination,
} from '@/types';
import { listQuotes, getQuote, deleteQuote, exportQuotes } from '@/api/quoteApi';
import {
  Download,
  Filter,
  FileText,
  DollarSign,
  TrendingUp,
  CheckCircle,
  Loader2,
  ChevronDown,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { formatNum } from '@/lib/format';
import { useLanguage } from '@/contexts/LanguageContext';
import { QuoteSearchBar } from './QuoteSearchBar';
import { QuoteHistoryTable } from './QuoteHistoryTable';
import { QuotePagination } from './QuotePagination';
import { QuoteDetailModal, type EmailDraft } from './QuoteDetailModal';

// A server message is shown as sent; our own fallbacks are stored as keys and
// translated at render, so fetchList needn't depend on `t` (its identity would
// re-run the fetch) and a switched language re-translates a visible error.
type ListError =
  | { key: 'history.error.load' | 'history.error.loadDetail' | 'history.error.delete' }
  | { text: string };

interface QuoteHistoryPageProps {
  onDuplicate?: (quote: QuoteDetail) => void;
  /** Margin and cost are admin-only; the API omits them for members. */
  hideMargin?: boolean;
}

export const QuoteHistoryPage: React.FC<QuoteHistoryPageProps> = ({ onDuplicate, hideMargin = true }) => {
  const [quotes, setQuotes] = useState<QuoteSummary[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [params, setParams] = useState<QuoteListParams>({
    page: 1,
    perPage: 20,
    amountCurrency: 'KRW',
  });
  const [searchInput, setSearchInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ListError | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<QuoteDetail | null>(null);
  // Unsent email text from a detail modal that closed to make way for the chat.
  const [emailDraft, setEmailDraft] = useState<{ quoteId: number; draft: EmailDraft } | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; refNo: string } | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (!exportMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [exportMenuOpen]);

  const fetchList = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listQuotes(params);
      setQuotes(data.quotes);
      setPagination(data.pagination);
    } catch (err) {
      Sentry.captureException(err);
      setError(err instanceof Error ? { text: err.message } : { key: 'history.error.load' });
    } finally {
      setIsLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParams((prev) => ({ ...prev, q: searchInput || undefined, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }));
  };

  const handleStatusFilter = (status: QuoteStatus | undefined) => {
    setParams((prev) => ({ ...prev, status, page: 1 }));
  };

  const handleView = async (id: number) => {
    setIsLoadingDetail(true);
    try {
      const detail = await getQuote(id);
      setSelectedQuote(detail);
    } catch (e) {
      Sentry.captureException(e);
      setError({ key: 'history.error.loadDetail' });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleEmailDraftChange = (quoteId: number, draft: EmailDraft | null) => {
    setEmailDraft((prev) => {
      if (draft) return { quoteId, draft };
      return prev?.quoteId === quoteId ? null : prev;
    });
  };

  const handleDelete = (id: number, refNo: string) => {
    setDeleteTarget({ id, refNo });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteQuote(deleteTarget.id);
      toast('success', t('history.toast.deleted').replace('{refNo}', deleteTarget.refNo));
      fetchList();
    } catch (e) {
      Sentry.captureException(e);
      setError({ key: 'history.error.delete' });
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      await exportQuotes(params, format);
      toast('success', t('history.toast.exported').replace('{format}', format.toUpperCase()));
    } catch (e) {
      Sentry.captureException(e);
      const message = e instanceof Error ? e.message
          : t('history.error.export').replace('{format}', format.toUpperCase());
      toast('error', message);
    }
  };

  const handleAmountChange = ({
    min,
    max,
  }: {
    min: number | undefined;
    max: number | undefined;
  }) => {
    setParams((prev) => ({ ...prev, minAmount: min, maxAmount: max, page: 1 }));
  };

  const handleCurrencyChange = (next: AmountCurrency) => {
    setParams((prev) => ({ ...prev, amountCurrency: next, page: 1 }));
  };

  const clearFilters = () => {
    setSearchInput('');
    setParams({ page: 1, perPage: 20, amountCurrency: 'KRW' });
  };

  const hasActiveFilters = !!(
    params.q ||
    params.status ||
    params.destinationCountry ||
    params.dateFrom ||
    params.dateTo ||
    params.minAmount != null ||
    params.maxAmount != null
  );

  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = quotes.filter((q) => {
      const d = new Date(q.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const totalAmount = thisMonth.reduce((sum, q) => sum + q.totalQuoteAmount, 0);
    // Members get no profitMargin from the API, so this would average
    // undefined into NaN. Aggregate only over rows that actually carry one.
    const withMargin = thisMonth.filter((q) => q.profitMargin !== undefined);
    const avgMargin =
      withMargin.length > 0
        ? withMargin.reduce((sum, q) => sum + (q.profitMargin ?? 0), 0) / withMargin.length
        : 0;
    const acceptedCount = quotes.filter((q) => q.status === 'accepted').length;
    const completedCount = quotes.filter(
      (q) => q.status === 'accepted' || q.status === 'rejected',
    ).length;
    const winRate = completedCount > 0 ? (acceptedCount / completedCount) * 100 : 0;
    return { count: thisMonth.length, totalAmount, avgMargin, winRate };
  }, [quotes]);

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      {/* Stats Cards */}
      {quotes.length > 0 && (
        <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6'>
          <StatCard
            icon={<FileText className='w-4 h-4 text-brand-blue-500' />}
            label={t('history.stat.thisMonth')}
            value={String(stats.count)}
          />
          <StatCard
            icon={<DollarSign className='w-4 h-4 text-green-500' />}
            label={t('history.stat.totalAmount')}
            value={`${formatNum(stats.totalAmount)}`}
            sub='KRW'
          />
          {!hideMargin && (
            <StatCard
              icon={<TrendingUp className='w-4 h-4 text-brand-blue-500' />}
              label={t('history.stat.avgMargin')}
              value={`${stats.avgMargin.toFixed(1)}%`}
            />
          )}
          <StatCard
            icon={<CheckCircle className='w-4 h-4 text-emerald-500' />}
            label={t('history.stat.winRate')}
            value={`${stats.winRate.toFixed(0)}%`}
          />
        </div>
      )}

      {/* Header */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4'>
        <div>
          <h2 className='text-xl font-bold text-gray-900 dark:text-white'>{t('history.title')}</h2>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            {pagination
              ? t('history.totalCount').replace('{count}', String(pagination.totalCount))
              : t('history.loading')}
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-colors ${
              showFilters || hasActiveFilters
                ? 'border-brand-blue-500 text-brand-blue-600 bg-brand-blue-50 dark:bg-brand-blue-900/20 dark:text-brand-blue-400'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <Filter className='w-4 h-4' />
            {t('history.filters')}
            {hasActiveFilters && <span className='w-2 h-2 bg-brand-blue-500 rounded-full' />}
          </button>
          <div className='relative' ref={exportMenuRef}>
            <button
              type='button'
              onClick={() => setExportMenuOpen((v) => !v)}
              aria-haspopup='menu'
              aria-expanded={exportMenuOpen}
              className='flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors'
            >
              <Download className='w-4 h-4' />
              {t('history.export')}
              <ChevronDown className='w-3.5 h-3.5' />
            </button>
            {exportMenuOpen && (
              <div
                role='menu'
                className='absolute right-0 mt-1 w-32 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg z-10'
              >
                <button
                  type='button'
                  role='menuitem'
                  onClick={() => {
                    setExportMenuOpen(false);
                    void handleExport('csv');
                  }}
                  className='block w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                >
                  CSV
                </button>
                <button
                  type='button'
                  role='menuitem'
                  onClick={() => {
                    setExportMenuOpen(false);
                    void handleExport('xlsx');
                  }}
                  className='block w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                >
                  Excel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <QuoteSearchBar
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onSearch={handleSearch}
        activeStatus={params.status}
        onStatusFilter={handleStatusFilter}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
        minAmount={params.minAmount}
        maxAmount={params.maxAmount}
        amountCurrency={params.amountCurrency ?? 'KRW'}
        onAmountChange={handleAmountChange}
        onCurrencyChange={handleCurrencyChange}
      />

      {/* Error */}
      {error && (
        <div className='mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-300'>
          {'key' in error ? t(error.key) : error.text}
        </div>
      )}

      {/* Table + Pagination */}
      <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm'>
        <QuoteHistoryTable
          quotes={quotes}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          onView={handleView}
          onDelete={handleDelete}
          hideMargin={hideMargin}
        />
        {pagination && <QuotePagination pagination={pagination} onPageChange={handlePageChange} />}
      </div>

      {/* Loading Overlay */}
      {isLoadingDetail && (
        <div
          role='status'
          aria-live='polite'
          aria-busy='true'
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/30'
        >
          <div className='flex items-center gap-3 bg-white dark:bg-gray-800 rounded-xl px-6 py-4 shadow-lg'>
            <Loader2 aria-hidden='true' className='w-5 h-5 animate-spin text-brand-blue-500' />
            <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
              {t('history.loadingQuote')}
            </span>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedQuote && (
        <QuoteDetailModal
          quote={selectedQuote}
          onClose={() => {
            setSelectedQuote(null);
            handleEmailDraftChange(selectedQuote.id, null);
          }}
          emailDraft={emailDraft?.quoteId === selectedQuote.id ? emailDraft.draft : undefined}
          onEmailDraftChange={(draft) => handleEmailDraftChange(selectedQuote.id, draft)}
          onDuplicate={onDuplicate}
          onStatusChange={() => fetchList()}
          hideMargin={hideMargin}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t('history.delete.title')}
        message={t('history.delete.message').replace('{refNo}', deleteTarget?.refNo ?? '')}
        confirmLabel={t('history.delete.confirm')}
        cancelLabel={t('history.delete.cancel')}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; sub?: string }> = ({
  icon,
  label,
  value,
  sub,
}) => (
  <div className='bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm'>
    <div className='flex items-center gap-1.5 mb-1'>
      {icon}
      <span className='text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
        {label}
      </span>
    </div>
    <p className='text-lg font-bold text-gray-900 dark:text-white tabular-nums'>
      {value}
      {sub && (
        <span className='text-xs text-gray-500 dark:text-gray-400 ml-1 font-normal'>{sub}</span>
      )}
    </p>
  </div>
);
