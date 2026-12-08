import { sentryEnabled } from './sentryEnabled';

describe('sentryEnabled', () => {
  it('is on in production with a DSN', () => {
    expect(sentryEnabled({ PROD: true, VITE_SENTRY_DSN: 'https://k@o.ingest.sentry.io/1' })).toBe(true);
  });

  it('is off without a DSN, even in production', () => {
    expect(sentryEnabled({ PROD: true, VITE_SENTRY_DSN: '' })).toBe(false);
    expect(sentryEnabled({ PROD: true })).toBe(false);
  });

  it('is off in development unless VITE_ENABLE_SENTRY opts in', () => {
    const dsn = 'https://k@o.ingest.sentry.io/1';
    expect(sentryEnabled({ PROD: false, VITE_SENTRY_DSN: dsn })).toBe(false);
    expect(sentryEnabled({ PROD: false, VITE_SENTRY_DSN: dsn, VITE_ENABLE_SENTRY: 'true' })).toBe(true);
  });
});
