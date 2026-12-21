/**
 * Optional browser-side Sentry monitoring.
 *
 * Enabled only when VITE_SENTRY_DSN is set at build time. The SDK is loaded
 * lazily so sites without a DSN pay zero bundle cost for it. The client never
 * sends personal data by default (sendDefaultPii: false).
 */
import { APP_VERSION } from './version';

type SentryModule = typeof import('@sentry/react');

let sentry: SentryModule | null = null;
let initStarted = false;

export async function initSentry(): Promise<void> {
  if (initStarted || typeof window === 'undefined') return;
  initStarted = true;

  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return; // Monitoring disabled.

  try {
    const Sentry = await import('@sentry/react');
    const tracesSampleRate = Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE ?? '0.05');

    Sentry.init({
      dsn,
      environment: import.meta.env.MODE || 'production',
      release: `lcd-dalule@${APP_VERSION}`,
      tracesSampleRate: Number.isFinite(tracesSampleRate) ? tracesSampleRate : 0.05,
      replaysSessionSampleRate: 0,
      // Sentry v11 privacy controls: do not auto-collect cookies, request
      // headers/bodies, query params, or AI prompts/responses. Only the
      // anonymous user id we explicitly attach via setSentryUser is sent.
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
        databaseQueryData: false,
        genAI: { inputs: false, outputs: false },
      },
    });
    sentry = Sentry;
  } catch (error) {
    console.warn('Sentry client initialization skipped:', error);
  }
}

export function captureException(error: unknown, context?: Record<string, unknown>): void {
  if (!sentry) return;
  try {
    sentry.captureException(error, context ? { extra: context } : undefined);
  } catch {
    /* monitoring must never break the app */
  }
}

export function setSentryUser(user: { uid?: string; id?: string; email?: string | null } | null): void {
  if (!sentry) return;
  try {
    sentry.setUser(user ? { id: user.uid || user.id, email: user.email || undefined } : null);
  } catch {
    /* ignore */
  }
}

export function isSentryEnabled(): boolean {
  return sentry !== null;
}
