import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getCachedResponse,
  setCachedResponse,
  clearAIResponseCache,
  getAIResponseCacheSize,
} from './aiCacheClient';

describe('aiCacheClient', () => {
  beforeEach(() => {
    clearAIResponseCache();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the stored reply for the same question key', () => {
    setCachedResponse('question: XIA-R15-LCD', 'answer');
    expect(getCachedResponse('question: XIA-R15-LCD')).toBe('answer');
  });

  it('does not mix replies for different conversation keys', () => {
    setCachedResponse('conv A', 'reply A');
    expect(getCachedResponse('conv B')).toBeNull();
  });

  it('expires entries after two hours', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T00:00:00Z'));
    setCachedResponse('k', 'v');
    expect(getCachedResponse('k')).toBe('v');

    vi.advanceTimersByTime(2 * 60 * 60 * 1000 + 1);
    expect(getCachedResponse('k')).toBeNull();
  });

  it('ignores empty replies', () => {
    setCachedResponse('k', '');
    expect(getCachedResponse('k')).toBeNull();
  });

  it('bounds the cache size to 200 entries', () => {
    for (let i = 0; i < 250; i++) setCachedResponse(`q${i}`, `a${i}`);
    expect(getAIResponseCacheSize()).toBeLessThanOrEqual(200);
  });
});
