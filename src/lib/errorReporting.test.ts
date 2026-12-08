import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const captureException = vi.fn();
const captureMessage = vi.fn();
vi.mock('@sentry/browser', () => ({ captureException, captureMessage }));

import * as reporting from './errorReporting';

// Waits for the lazily imported SDK to resolve.
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('errorReporting', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SENTRY_DSN', 'https://key@o0.ingest.sentry.io/0');
    vi.stubEnv('VITE_ENABLE_SENTRY', 'true');
    captureException.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('does not touch the SDK when this build does not report', async () => {
    vi.stubEnv('VITE_SENTRY_DSN', '');
    reporting.captureException(new Error('dropped'));
    await flush();
    expect(captureException).not.toHaveBeenCalled();
  });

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
