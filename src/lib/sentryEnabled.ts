// Whether this build reports to Sentry at all. Without a DSN, or outside
// production unless VITE_ENABLE_SENTRY opts in, Sentry.init would create no
// client, so fetching the SDK (142 KB gz, replay included) is pure waste.
interface SentryEnv {
  PROD: boolean;
  VITE_SENTRY_DSN?: string;
  VITE_ENABLE_SENTRY?: string;
}

export const sentryEnabled = (env: SentryEnv): boolean =>
  Boolean(env.VITE_SENTRY_DSN) && (env.PROD || env.VITE_ENABLE_SENTRY === 'true');
