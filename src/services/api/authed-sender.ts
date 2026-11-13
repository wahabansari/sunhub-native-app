import { AppError, isAppError } from '@/errors/app-error';
import type { SessionStorage } from '@/services/storage/session-storage';
import { isRecord } from '@/utils/guards';

import type { ApiClient, ApiRequestOptions } from './api-client';

export type AuthedSender = <T>(
  options: Omit<ApiRequestOptions, 'token'>,
  fallback: string,
) => Promise<T>;

/**
 * Sends a request as the signed-in user. A missing session, a rejected request (4xx other than 401,
 * which stays so the app can sign the user out) and a `status: 0` reply all become a readable error.
 */
export function createAuthedSender(api: ApiClient, session: SessionStorage): AuthedSender {
  return async function send<T>(
    options: Omit<ApiRequestOptions, 'token'>,
    fallback: string,
  ): Promise<T> {
    const stored = await session.read();
    if (!stored) {
      throw new AppError('AUTH_INVALID_SESSION', 'No session', {
        userMessage: 'Please sign in to continue.',
      });
    }

    let payload: unknown;
    try {
      payload = await api.request<unknown>({ ...options, token: stored.accessToken });
    } catch (error) {
      if (isAppError(error) && error.status !== undefined && error.status < 500) {
        if (error.status === 401) throw error;
        throw new AppError('ACCOUNT_REQUEST_FAILED', 'Request was rejected', {
          status: error.status,
          userMessage: error.serverMessages[0] ?? fallback,
          serverMessages: error.serverMessages,
          fieldErrors: error.fieldErrors,
        });
      }
      throw error;
    }

    if (
      isRecord(payload) &&
      (payload.status === 0 || payload.status === false || payload.success === false)
    ) {
      const message =
        typeof payload.message === 'string' && payload.message ? payload.message : fallback;
      throw new AppError('ACCOUNT_REQUEST_FAILED', 'Request returned a failure', {
        userMessage: message,
      });
    }
    return payload as T;
  };
}
