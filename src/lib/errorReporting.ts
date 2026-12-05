// Error reporting without putting the Sentry SDK on the critical path.
//
// index.tsx defers Sentry.init to idle time, but every module that imported
// '@sentry/browser' statically pulled the whole SDK chunk (replay included)
// into the first load as a modulepreload. Call sites import this module
// instead; the SDK is fetched on the first report and shares the client that
// index.tsx initialises. A report made before init is a no-op, as it was with
// the static import.
import { sentryEnabled } from './sentryEnabled';

type SentrySdk = typeof import('@sentry/browser');

let sdk: Promise<SentrySdk> | null = null;
// With reporting off, index.tsx never creates a client, so a report would be a
// no-op that still downloads the SDK. Skip the fetch instead.
const loadSdk = (): Promise<SentrySdk> =>
  sentryEnabled(import.meta.env)
    ? (sdk ??= import('@sentry/browser'))
    : Promise.reject(new Error('Sentry reporting is off in this build'));

export function captureException(exception: unknown, captureContext?: unknown): void {
  loadSdk()
    .then((s) => s.captureException(exception, captureContext))
    .catch(() => {
      // Reporting must never break the caller (e.g. the chunk failed to load).
    });
}

export function captureMessage(message: string, captureContext?: unknown): void {
  loadSdk()
    .then((s) => s.captureMessage(message, captureContext))
    .catch(() => {
      // Same as above.
    });
}
