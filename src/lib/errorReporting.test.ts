import { describe, it, expect, vi } from 'vitest';

const captureException = vi.fn();
const captureMessage = vi.fn();
vi.mock('@sentry/browser', () => ({ captureException, captureMessage }));

import * as reporting from './errorReporting';

// Waits for the lazily imported SDK to resolve.
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('errorReporting', () => {
  it('forwards exceptions and their context to the Sentry SDK once it loads', async () => {
    const error = new Error('boom');
    reporting.captureException(error, { tags: { feature: 'x' } });
    await flush();
    expect(captureException).toHaveBeenCalledWith(error, { tags: { feature: 'x' } });
  });

  it('forwards messages with their level', async () => {
    reporting.captureMessage('Invalid QuoteInput', 'warning');
    await flush();
    expect(captureMessage).toHaveBeenCalledWith('Invalid QuoteInput', 'warning');
  });
});
