/**
 * Lightweight in-memory cache for AI Assistant replies.
 *
 * - Browser-safe: no Node.js APIs, no extra dependencies.
 * - TTL: 2 hours, max 200 entries (LRU eviction by insertion order).
 * - Lives only for the current page session; nothing is persisted to disk
 *   or to external storage.
 *
 * It is a fast path in front of the server-side cache so that a technician
 * asking the same question twice does not even make a network request.
 */

const TTL_MS = 2 * 60 * 60 * 1000;
const MAX_ENTRIES = 200;

interface CacheEntry {
  value: string;
  expiresAt: number;
}

const store = new Map<string, CacheEntry>();

/** Fast, non-cryptographic 64-bit-ish FNV-1a hash used for cache keys. */
function hashKey(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${input.length}`;
}

/** Returns the cached reply for a question/conversation key, or null. */
export function getCachedResponse(keyInput: string): string | null {
  const key = hashKey(keyInput);
  const entry = store.get(key);
  if (!entry) return null;

  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return null;
  }

  // Refresh recency (Map keeps insertion order).
  store.delete(key);
  store.set(key, entry);
  return entry.value;
}

/** Stores a successful AI reply for the given question/conversation key. */
export function setCachedResponse(keyInput: string, value: string): void {
  if (!value) return;

  if (store.size >= MAX_ENTRIES) {
    const now = Date.now();
    for (const [k, entry] of store) {
      if (entry.expiresAt <= now) store.delete(k);
    }
    while (store.size >= MAX_ENTRIES) {
      const oldest = store.keys().next().value;
      if (oldest === undefined) break;
      store.delete(oldest);
    }
  }

  store.set(hashKey(keyInput), { value, expiresAt: Date.now() + TTL_MS });
}

/** Clears every cached reply in this tab. */
export function clearAIResponseCache(): void {
  store.clear();
}

/** Current number of cached entries (used for tests / diagnostics). */
export function getAIResponseCacheSize(): number {
  return store.size;
}
