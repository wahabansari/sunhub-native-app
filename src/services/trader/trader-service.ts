import { API_ENDPOINTS } from '@/constants/api';
import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient, ApiRequestOptions } from '@/services/api/api-client';
import { isRecord, stringValue } from '@/services/catalog/catalog-normalizers';
import type { SessionStorage } from '@/services/storage/session-storage';
import type { ChatMessage, TraderOffer, TraderPage, TraderRole } from '@/types/trader';

import { normalizeMessages, normalizeOffers, parseOfferId } from './trader-mappers';

export type OfferListKind = 'bids' | 'contract';

const OFFERS_PAGE_SIZE = 25;
export const CHAT_PAGE_SIZE = 20;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,60}$/;

export interface TraderService {
  listOffers(
    kind: OfferListKind,
    page: number,
    role?: TraderRole,
  ): Promise<TraderPage<TraderOffer>>;
  /** One page of a chat's messages, oldest first. Page 1 holds the newest messages. */
  getMessages(offerId: string, page: number, role?: TraderRole): Promise<ChatMessage[]>;
  sendMessage(offerId: string, text: string): Promise<void>;
  markRead(offerId: string): Promise<void>;
  /** Text-message alerts for one chat. `accountId` is the signed-in user's id. */
  saveSmsSettings(
    offerId: string,
    settings: { accountId: string; role: TraderRole; mobile: string; enabled: boolean },
  ): Promise<void>;
  /** Starts (or finds) the chat for a deal and returns its offer id. */
  startChat(listingId: string): Promise<string>;
}

export interface TraderServiceDependencies {
  /** `null` when no broker API is configured. */
  broker: ApiClient | null;
  session: SessionStorage;
}

function failure(message: string, userMessage: string, status?: number): AppError {
  return new AppError('ACCOUNT_REQUEST_FAILED', message, { status, userMessage });
}

function assertId(id: string): void {
  if (!ID_PATTERN.test(id)) throw failure('Invalid id', 'That conversation could not be found.');
}

export function createTraderService({ broker, session }: TraderServiceDependencies): TraderService {
  async function send<T>(options: Omit<ApiRequestOptions, 'token'>, fallback: string): Promise<T> {
    if (!broker) throw failure('Broker API is not configured', 'Trader chat is not available.');
    const stored = await session.read();
    if (!stored) {
      throw new AppError('AUTH_INVALID_SESSION', 'No session', {
        userMessage: 'Please sign in to continue.',
      });
    }

    let payload: unknown;
    try {
      payload = await broker.request<unknown>({ ...options, token: stored.accessToken });
    } catch (error) {
      if (
        isAppError(error) &&
        error.status !== undefined &&
        error.status < 500 &&
        error.status !== 401
      ) {
        throw failure(
          'Broker request was rejected',
          error.serverMessages[0] ?? fallback,
          error.status,
        );
      }
      throw error;
    }

    // The broker reports failures as `success: false` with a message, sometimes with a 200.
    if (isRecord(payload) && payload.success === false) {
      throw failure(
        'Broker request returned success=false',
        stringValue(payload.message, fallback),
      );
    }
    return payload as T;
  }

  const listOffers: TraderService['listOffers'] = async (kind, page, role = 'buyer') => {
    const params = new URLSearchParams({
      status: kind,
      role,
      page: String(Math.max(1, page)),
      limit: String(OFFERS_PAGE_SIZE),
      sort: '-offer_updated_date',
    });
    const payload = await send<unknown>(
      { path: `${API_ENDPOINTS.broker.userListings}?${params.toString()}` },
      'Your deals could not be loaded.',
    );
    return normalizeOffers(payload);
  };

  return {
    listOffers,

    async getMessages(offerId, page, role = 'buyer') {
      assertId(offerId);
      const payload = await send<unknown>(
        {
          path: `${API_ENDPOINTS.broker.offerMessages.replace(':offerId', offerId)}?limit=${CHAT_PAGE_SIZE}&page=${Math.max(1, page)}`,
        },
        'Messages could not be loaded.',
      );
      return normalizeMessages(payload, role);
    },

    async sendMessage(offerId, text) {
      assertId(offerId);
      const message = text.trim();
      if (!message) throw failure('Empty message', 'Type a message first.');

      await send<unknown>(
        {
          method: 'PUT',
          path: API_ENDPOINTS.broker.sendOfferMessage.replace(':offerId', offerId),
          body: { to: 'Sunhub', msg: message },
        },
        'Your message could not be sent.',
      );
    },

    async markRead(offerId) {
      assertId(offerId);
      await send<unknown>(
        {
          method: 'PUT',
          path: `offer/msg-read/${offerId}`,
          body: { date: new Date().toISOString() },
        },
        'Messages could not be marked as read.',
      );
    },

    async saveSmsSettings(offerId, { accountId, role, mobile, enabled }) {
      assertId(offerId);
      assertId(accountId);
      const digits = mobile.replace(/\D/g, '').slice(-10);
      if (enabled && digits.length !== 10) {
        throw failure('Bad mobile number', 'Enter a valid 10-digit mobile number.');
      }
      await send<unknown>(
        {
          method: 'POST',
          path: `offer/sms-settings/${offerId}`,
          body: {
            buyer_id: accountId,
            mobile_number: digits,
            notification_enabled: enabled,
            remind_later: false,
            isSeller: role === 'seller',
          },
        },
        'Your text alert settings could not be saved.',
      );
    },

    async startChat(listingId) {
      assertId(listingId);

      try {
        const payload = await send<unknown>(
          { method: 'POST', path: `${API_ENDPOINTS.broker.inquiry}/${listingId}`, body: {} },
          'We could not start a chat for this deal.',
        );
        const offerId = parseOfferId(payload);
        if (offerId) return offerId;
        throw failure('Inquiry returned no offer id', 'We could not start a chat for this deal.');
      } catch (error) {
        // A buyer who already bid on this deal has a chat; open it instead of failing.
        if (isAppError(error) && /already/i.test(error.userMessage)) {
          const existing = (await listOffers('bids', 1)).items.find(
            (offer) => offer.listingId === listingId && offer.offerId,
          );
          if (existing?.offerId) return existing.offerId;
        }
        throw error;
      }
    },
  };
}
