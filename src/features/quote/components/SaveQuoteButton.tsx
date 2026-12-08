import React, { useState, useMemo } from 'react';
import * as Sentry from '@/lib/errorReporting';
import { QuoteInput, QuoteResult } from '@/types';
import { saveQuote } from '@/api/quoteApi';
import { sendQuoteSlackNotification } from '@/lib/slackNotification';
import { trackEvent, IntercomEvents } from '@/lib/intercom';
import { Save, Check, Loader2, ExternalLink } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/contexts/AuthContext';
import { formatKRW, formatUSD } from '@/lib/format';
import { isKoreanNationality } from '@/pages/quoteAccess';

interface Props {
  input: QuoteInput;
  result?: QuoteResult | null;
  onSaved?: (referenceNo: string) => void;
}

export const SaveQuoteButton: React.FC<Props> = ({ input, result, onSaved }) => {
  const { user } = useAuth();
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');
  const [savedRefNo, setSavedRefNo] = useState<string | null>(null);
  const [lastSavedHash, setLastSavedHash] = useState<string | null>(null);
  const [showDupeConfirm, setShowDupeConfirm] = useState(false);
  const { toast } = useToast();

  // Validation: items + destination + result must exist
  const isValid = useMemo(() => {
    return input.items.length > 0 && input.destinationCountry.trim() !== '' && result != null;
  }, [input.items.length, input.destinationCountry, result]);

  // Hash for duplicate detection (resets when input changes)
  const inputHash = useMemo(() => JSON.stringify(input), [input]);

  const doSave = async (isDuplicate = false) => {
    setState('saving');
    try {
      const detail = await saveQuote(input, notes || undefined);
      setSavedRefNo(detail.referenceNo);
      setLastSavedHash(inputHash);
      setState('saved');
      setShowNotes(false);
      setNotes('');
      toast('success', `Quote saved: ${detail.referenceNo}`);
      // The server prices a non-admin's saved quote at their margin rule. If the
      // page had not finished resolving that rule (or the lookup failed and it
      // fell back), the saved price is not the one on screen — say which was kept.
      // KRW is only shown to Korean accounts (and admins), matching the result panel.
      if (result && Number(detail.totalQuoteAmount) !== result.totalQuoteAmount) {
        const savedAmount =
          user?.role === 'admin' || isKoreanNationality(user?.nationality)
            ? formatKRW(Number(detail.totalQuoteAmount))
            : formatUSD(Number(detail.totalQuoteAmountUSD));
        toast(
          'warning',
          `${detail.referenceNo} was saved at ${savedAmount} — your margin rule was applied when saving, so it differs from the amount shown. Check the saved quote in History.`,
        );
      }
      // Notify Intercom so operator-side auto-messages and segments
      // can react to saved quotes (e.g., "first save" congrats).
      trackEvent(IntercomEvents.QuoteSaved, {
        reference_no: detail.referenceNo,
        carrier: input.overseasCarrier,
        destination: input.destinationCountry,
        // The saved amount, not the on-screen one — the server may have re-priced
        // a member's quote at their margin rule (see the warning above).
        total_krw: Number(detail.totalQuoteAmount ?? result?.totalQuoteAmount ?? 0),
        is_duplicate: isDuplicate,
      });
      if (user && user.role === 'member' && !isDuplicate) {
        sendQuoteSlackNotification(detail.referenceNo);
      }
      setTimeout(() => {
        setState('idle');
        setSavedRefNo(null);
      }, 4000);
    } catch (e) {
      Sentry.captureException(e);
      setShowNotes(false);
      setState('error');
      const msg = e instanceof Error ? e.message : 'Unknown error';
      toast('error', `Failed to save quote: ${msg}`);
      setTimeout(() => setState('idle'), 5000);
    }
  };

  const handleSave = async () => {
    if (lastSavedHash === inputHash) {
      setShowDupeConfirm(true);
      return;
    }
    doSave();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') {
      setShowNotes(false);
      setNotes('');
    }
  };

  const dupeDialog = (
    <ConfirmDialog
      open={showDupeConfirm}
      title='Duplicate Quote'
      message='This quote was already saved. Save again?'
      confirmLabel='Save Again'
      variant='warning'
      onConfirm={() => {
        setShowDupeConfirm(false);
        doSave(true);
      }}
      onCancel={() => setShowDupeConfirm(false)}
    />
  );

  // Notes input mode
  if (showNotes) {
    return (
      <>
        {dupeDialog}
        <div className='flex items-center gap-2'>
          <input
            type='text'
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder='Add notes (optional)'
            className='px-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-blue-500 focus:border-transparent w-48'
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={state === 'saving'}
            className='flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-brand-blue-600 rounded-lg hover:bg-brand-blue-700 disabled:opacity-50 transition-colors'
          >
            {state === 'saving' ? (
              <Loader2 className='w-3 h-3 animate-spin' />
            ) : (
              <Save className='w-3 h-3' />
            )}
            Save
          </button>
          <button
            onClick={() => {
              setShowNotes(false);
              setNotes('');
            }}
            className='text-xs text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
          >
            Cancel
          </button>
        </div>
      </>
    );
  }

  // Saved state with ref no + View link
  if (state === 'saved' && savedRefNo) {
    return (
      <div className='flex items-center gap-2'>
        <span className='flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 rounded-lg'>
          <Check className='w-3.5 h-3.5' />
          Saved! {savedRefNo}
        </span>
        {onSaved && (
          <button
            onClick={() => onSaved(savedRefNo)}
            className='flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-brand-blue-600 dark:text-brand-blue-400 hover:bg-brand-blue-50 dark:hover:bg-brand-blue-900/20 rounded-lg transition-colors'
          >
            View <ExternalLink className='w-3 h-3' />
          </button>
        )}
      </div>
    );
  }

  // Error state
  if (state === 'error') {
    return (
      <span className='flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 rounded-lg'>
        Failed to save
      </span>
    );
  }

  // Default idle state
  return (
    <button
      onClick={() => setShowNotes(true)}
      disabled={!isValid || state === 'saving'}
      title={!isValid ? 'Enter cargo and destination first' : 'Save this quote'}
      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
        !isValid
          ? 'text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 cursor-not-allowed opacity-50'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600'
      }`}
    >
      <Save className='w-3.5 h-3.5' /> Save Quote
    </button>
  );
};
