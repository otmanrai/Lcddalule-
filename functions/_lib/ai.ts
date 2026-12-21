// Shared helpers for Cloudflare Pages Functions (same-origin /api endpoints).
export interface AiEnv {
  DEEPSEEK_API_KEY?: string;
  GEMINI_API_KEY?: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// In-isolate response cache for AI endpoints.
// Cloudflare may run multiple isolates; this cache is best-effort per isolate.
// It still collapses repeated identical questions and concurrent duplicates
// within a warm isolate without any extra infrastructure.
// ---------------------------------------------------------------------------
export interface CachedAiReply {
  text: string;
  provider: string;
}

const AI_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const AI_CACHE_MAX_ENTRIES = 300;
const aiResponseCache = new Map<string, { value: CachedAiReply; expiresAt: number }>();
const aiInflight = new Map<string, Promise<CachedAiReply>>();

/** FNV-1a based cache key (Workers-compatible, synchronous, no node:crypto). */
export function aiCacheKey(scope: string, payload: unknown): string {
  const input = scope + '\n' + JSON.stringify(payload);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x85ebca6b);
  }
  return `${scope}:${(h1 >>> 0).toString(36)}:${(h2 >>> 0).toString(36)}:${input.length}`;
}

export async function getOrComputeCachedReply(
  key: string,
  compute: () => Promise<CachedAiReply>,
): Promise<{ reply: CachedAiReply; cached: boolean }> {
  const entry = aiResponseCache.get(key);
  if (entry) {
    if (entry.expiresAt > Date.now()) return { reply: entry.value, cached: true };
    aiResponseCache.delete(key);
  }

  const pendingExisting = aiInflight.get(key);
  if (pendingExisting) return { reply: await pendingExisting, cached: true };

  const pending = compute();
  aiInflight.set(key, pending);
  try {
    const reply = await pending;
    if (aiResponseCache.size >= AI_CACHE_MAX_ENTRIES) {
      const now = Date.now();
      for (const [k, v] of aiResponseCache) {
        if (v.expiresAt <= now) aiResponseCache.delete(k);
      }
      while (aiResponseCache.size >= AI_CACHE_MAX_ENTRIES) {
        const oldest = aiResponseCache.keys().next().value;
        if (oldest === undefined) break;
        aiResponseCache.delete(oldest);
      }
    }
    aiResponseCache.set(key, { value: reply, expiresAt: Date.now() + AI_CACHE_TTL_MS });
    return { reply, cached: false };
  } finally {
    aiInflight.delete(key);
  }
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function readJsonBody<T = any>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    return {} as T;
  }
}

// ---------------------------------------------------------------------------
// Timeouts + retries for outbound DeepSeek calls (Workers-compatible).
// A stalled upstream would otherwise hold the function open until the platform
// kills it. Retries happen only for transient failures (network, timeout,
// 408/425/429/5xx); 4xx auth/validation errors fail immediately.
// ---------------------------------------------------------------------------
export const AI_HTTP_TIMEOUT_MS = 25_000;
export const AI_HTTP_MAX_RETRIES = 1; // total attempts = 2
const AI_HTTP_RETRY_BASE_DELAY_MS = 600;

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableHttpStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw new Error(`External request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: { timeoutMs?: number; retries?: number; label?: string } = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? AI_HTTP_TIMEOUT_MS;
  const retries = options.retries ?? AI_HTTP_MAX_RETRIES;
  const label = options.label ?? 'external API';
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, init, timeoutMs);
      if (attempt < retries && isRetryableHttpStatus(response.status)) {
        const retryAfterSeconds = Number(response.headers.get('retry-after'));
        const delay = Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
          ? Math.min(retryAfterSeconds * 1000, 5000)
          : Math.min(AI_HTTP_RETRY_BASE_DELAY_MS * 2 ** attempt, 3000);
        console.warn(`[ai-retry] ${label} returned HTTP ${response.status}; retrying in ${delay}ms (attempt ${attempt + 1}/${retries + 1})`);
        await sleepMs(delay);
        continue;
      }
      return response;
    } catch (error: any) {
      lastError = error;
      if (attempt >= retries) break;
      const delay = Math.min(AI_HTTP_RETRY_BASE_DELAY_MS * 2 ** attempt, 3000);
      console.warn(`[ai-retry] ${label} failed (${error?.message || 'network error'}); retrying in ${delay}ms (attempt ${attempt + 1}/${retries + 1})`);
      await sleepMs(delay);
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`${label} request failed`);
}

export async function callDeepSeek(
  env: AiEnv,
  messages: Array<{ role: string; content: string }>,
  temperature = 0.7,
): Promise<string> {
  const apiKey = env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY is not configured for this deployment');
  const res = await fetchWithRetry(
    'https://api.deepseek.com/chat/completions',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: 'deepseek-chat', messages, temperature, stream: false }),
    },
    { timeoutMs: AI_HTTP_TIMEOUT_MS, retries: AI_HTTP_MAX_RETRIES, label: 'DeepSeek chat' },
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`DeepSeek API error (${res.status}): ${text.slice(0, 300)}`);
  }
  const data: any = await res.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error('Empty response from DeepSeek');
  return reply as string;
}

export function extractJson(text: string): any {
  let clean = text.trim();
  const match = clean.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (match && match[1]) clean = match[1].trim();
  return JSON.parse(clean);
}
