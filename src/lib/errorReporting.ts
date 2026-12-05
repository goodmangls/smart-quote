// Error reporting without putting the Sentry SDK on the critical path.
//
// index.tsx defers Sentry.init to idle time, but every module that imported
// '@sentry/browser' statically pulled the whole SDK chunk (replay included)
// into the first load as a modulepreload. Call sites import this module
// instead; the SDK is fetched on the first report and shares the client that
// index.tsx initialises. A report made before init is a no-op, as it was with
// the static import.
type SentrySdk = typeof import('@sentry/browser');

let sdk: Promise<SentrySdk> | null = null;
const loadSdk = (): Promise<SentrySdk> => (sdk ??= import('@sentry/browser'));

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
