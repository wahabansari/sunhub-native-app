import { describe, expect, it } from 'vitest';

import { AppError } from '@/errors/app-error';
import { retryDelay, shouldRetry } from '@/providers/query-retry';

const http = (status: number) => new AppError('HTTP', 'failed', { status });

describe('query retry rules', () => {
  it('waits and tries again when the server says too many requests', () => {
    expect(shouldRetry(0, http(429))).toBe(true);
    expect(shouldRetry(2, http(429))).toBe(true);
    expect(shouldRetry(3, http(429))).toBe(false);
    expect([0, 1, 2].map((n) => retryDelay(n, http(429)))).toEqual([5000, 10000, 20000]);
  });

  it('does not repeat a rejected request', () => {
    expect(shouldRetry(0, http(404))).toBe(false);
  });

  it('retries a server or network failure once, quickly', () => {
    expect(shouldRetry(0, http(500))).toBe(true);
    expect(shouldRetry(1, http(500))).toBe(false);
    expect(retryDelay(0, new AppError('NETWORK', 'offline'))).toBe(1000);
  });
});
