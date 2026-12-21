/**
 * fetch() with an AbortController timeout and bounded retries.
 *
 * Used for same-origin /api/* calls that proxy external AI providers. The
 * server already retries upstream providers; this adds a client-side ceiling so
 * a dead connection cannot leave a spinner running forever, and retries only
 * transient failures (network errors, 408/425/429/5xx).
 *
 * Timeouts are NOT retried by default (retryOnTimeout=false) because waiting
 * for the same long timeout twice is a poor experience; pass retryOnTimeout:true
 * only if the endpoint is safe to call again after a timeout.
 */

export interface FetchWithRetryOptions {
  /** Per-attempt timeout in milliseconds. Default: 60s. */
  timeoutMs?: number;
  /** Number of retries after the first attempt. Default: 1. */
  retries?: number;
  /** Base delay before a retry; doubles each attempt. Default: 600ms. */
  retryDelayMs?: number;
  /** Retry when the attempt was aborted due to timeout. Default: false. */
  retryOnTimeout?: boolean;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: FetchWithRetryOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 60_000;
  const retries = options.retries ?? 1;
  const retryDelayMs = options.retryDelayMs ?? 600;
  const retryOnTimeout = options.retryOnTimeout ?? false;

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(input, { ...init, signal: controller.signal });
      clearTimeout(timer);

      if (attempt < retries && isRetryableStatus(response.status)) {
        const retryAfter = Number(response.headers.get('retry-after'));
        const delay = Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.min(retryAfter * 1000, 5000)
          : retryDelayMs * 2 ** attempt;
        await sleep(delay);
        continue;
      }
      return response;
    } catch (error: any) {
      clearTimeout(timer);
      lastError = error;
      const isTimeout = error?.name === 'AbortError';
      if (attempt >= retries) break;
      if (isTimeout && !retryOnTimeout) break;
      await sleep(retryDelayMs * 2 ** attempt);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Network request failed');
}
