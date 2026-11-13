import { API_ENDPOINTS, AUTH_ENDPOINTS } from '@/constants/api';
import { WEB_ORIGIN } from '@/constants/info-pages';
import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient, ApiRequestOptions } from '@/services/api/api-client';
import { isRecord, stringValue } from '@/services/catalog/catalog-normalizers';
import type { SessionStorage } from '@/services/storage/session-storage';
import type {
  DealStatus,
  PayoutAccount,
  PayoutInput,
  SalesMetric,
  SellerDeal,
} from '@/types/seller';
import type { TraderPage } from '@/types/trader';

import {
  normalizePayoutAccount,
  normalizeSellerDeals,
  normalizeSnapshot,
  parseOnboardingUrl,
} from './seller-mappers';

/** Where Stripe sends the seller after onboarding. Stripe needs a public https page, so it is the web page. */
const STRIPE_RETURN_URL = `${WEB_ORIGIN}/my-sunhub/seller-overview/stripe-onboarding`;
const SNAPSHOT_PATH = '/client/payout/my-account/snapshot';
const PAYOUT_ACCOUNTS_PATH = '/client/payout/accounts';
const ONBOARDING_PATH = '/client/payout/my-account/get-onboarding-link';
const BULK_STATUS_PATH = '/client/my/items/bulk/change-status';
const UUID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const WEBSITE_PATTERN = /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}$/i;

export interface SellerService {
  getSnapshot(): Promise<SalesMetric[]>;
  getPayoutAccount(): Promise<PayoutAccount | null>;
  /** A fresh Stripe onboarding link for the seller's existing payout account. */
  getOnboardingUrl(): Promise<string>;
  /** Creates the payout account and returns the Stripe onboarding link for it. */
  createPayoutAccount(input: PayoutInput): Promise<string>;
  setProductsActive(uuids: string[], active: boolean): Promise<void>;
  listDeals(page: number, search?: string): Promise<TraderPage<SellerDeal>>;
  setDealStatus(listingId: string, status: DealStatus): Promise<void>;
}

export interface SellerServiceDependencies {
  api: ApiClient;
  /** `null` when no broker API is configured. */
  broker: ApiClient | null;
  session: SessionStorage;
}

function failure(message: string, userMessage: string, status?: number): AppError {
  return new AppError('ACCOUNT_REQUEST_FAILED', message, { status, userMessage });
}

/** Adds https:// when the seller typed a bare domain, and rejects anything that is not a web address. */
export function normalizeWebsite(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  const withScheme = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  return WEBSITE_PATTERN.test(withScheme) ? withScheme : null;
}

export function createSellerService({
  api,
  broker,
  session,
}: SellerServiceDependencies): SellerService {
  async function send<T>(
    client: ApiClient | null,
    options: Omit<ApiRequestOptions, 'token'>,
    fallback: string,
  ): Promise<T> {
    if (!client) throw failure('API is not configured', 'This feature is not available.');
    const stored = await session.read();
    if (!stored) {
      throw new AppError('AUTH_INVALID_SESSION', 'No session', {
        userMessage: 'Please sign in to continue.',
      });
    }

    let payload: unknown;
    try {
      payload = await client.request<unknown>({ ...options, token: stored.accessToken });
    } catch (error) {
      if (
        isAppError(error) &&
        error.status !== undefined &&
        error.status < 500 &&
        error.status !== 401
      ) {
        throw failure(
          'Seller request was rejected',
          error.serverMessages[0] ?? fallback,
          error.status,
        );
      }
      throw error;
    }

    if (
      isRecord(payload) &&
      (payload.status === 0 || payload.status === false || payload.success === false)
    ) {
      throw failure('Seller request returned a failure', stringValue(payload.message, fallback));
    }
    return payload as T;
  }

  return {
    async getSnapshot() {
      return normalizeSnapshot(
        await send<unknown>(
          api,
          { path: SNAPSHOT_PATH },
          'Your sales snapshot could not be loaded.',
        ),
      );
    },

    async getPayoutAccount() {
      return normalizePayoutAccount(
        await send<unknown>(
          api,
          { path: AUTH_ENDPOINTS.profile },
          'Your payout details could not be loaded.',
        ),
      );
    },

    async getOnboardingUrl() {
      const payload = await send<unknown>(
        api,
        { path: `${ONBOARDING_PATH}?return_url=${encodeURIComponent(STRIPE_RETURN_URL)}` },
        'We could not open Stripe onboarding.',
      );
      const url = parseOnboardingUrl(payload);
      if (!url)
        throw failure('No onboarding link', 'Stripe onboarding is not available right now.');
      return url;
    },

    async createPayoutAccount({ businessName, businessType, website }) {
      const name = businessName.trim();
      const site = normalizeWebsite(website);
      if (!name) throw failure('Missing business name', 'Enter your business name.');
      if (!site)
        throw failure('Bad website', 'Enter a valid website, for example https://example.com.');

      const payload = await send<unknown>(
        api,
        {
          method: 'POST',
          path: PAYOUT_ACCOUNTS_PATH,
          body: {
            country: 'us',
            business_name: name,
            business_type: businessType,
            business_website: site,
            return_url: STRIPE_RETURN_URL,
          },
        },
        'Your payout account could not be created.',
      );
      const url = parseOnboardingUrl(payload);
      if (!url)
        throw failure(
          'No onboarding link',
          'Your account was saved, but Stripe onboarding is not available yet.',
        );
      return url;
    },

    async setProductsActive(uuids, active) {
      const items = uuids.filter((uuid) => UUID_PATTERN.test(uuid)).map((uuid) => ({ uuid }));
      if (!items.length) throw failure('No products', 'Choose a product first.');
      await send<unknown>(
        api,
        { method: 'PUT', path: BULK_STATUS_PATH, body: { items, status: active ? 1 : 0 } },
        'The product status could not be changed.',
      );
    },

    async listDeals(page, search) {
      const params = new URLSearchParams({ page: String(Math.max(1, page)) });
      const term = search?.trim();
      if (term) params.set('search', term.slice(0, 80));
      return normalizeSellerDeals(
        await send<unknown>(
          broker,
          { path: `${API_ENDPOINTS.broker.createListing}?${params.toString()}` },
          'Your deals could not be loaded.',
        ),
      );
    },

    async setDealStatus(listingId, status) {
      if (!UUID_PATTERN.test(listingId))
        throw failure('Invalid id', 'That deal could not be found.');
      await send<unknown>(
        broker,
        {
          method: 'PUT',
          path: API_ENDPOINTS.broker.updateStatus,
          body: { listing_id: [listingId], status },
        },
        'The deal status could not be changed.',
      );
    },
  };
}
