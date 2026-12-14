import { isAppError } from '@/errors/app-error';

const MAX_RETRIES = 1;
/** The API allows 60 requests a minute; a longer wait gets the screen through the limit. */
const RATE_LIMITED = 429;
const MAX_RATE_LIMIT_RETRIES = 3;
const RATE_LIMIT_DELAY_MS = 5000;
const DELAY_MS = 1000;

function statusOf(error: unknown): number | undefined {
  return isAppError(error) ? error.status : undefined;
}

/** Retry network, timeout and server failures once, and rate limits a few times; never other 4xx. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const status = statusOf(error);
  if (status === RATE_LIMITED) return failureCount < MAX_RATE_LIMIT_RETRIES;
  if (failureCount >= MAX_RETRIES) return false;
  return !(status !== undefined && status < 500);
}

export function retryDelay(failureCount: number, error: unknown): number {
  if (statusOf(error) !== RATE_LIMITED) return DELAY_MS;
  return RATE_LIMIT_DELAY_MS * 2 ** failureCount;
}
