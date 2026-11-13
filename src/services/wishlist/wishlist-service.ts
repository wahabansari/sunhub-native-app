import { API_ENDPOINTS } from '@/constants/api';
import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient, ApiRequestOptions } from '@/services/api/api-client';
import { isRecord, normalizeProduct } from '@/services/catalog/catalog-normalizers';
import type { SessionStorage } from '@/services/storage/session-storage';
import type { HomeProduct } from '@/types/home';

const WISHLIST_LIMIT = 100;
const PRODUCT_UUID = /^[A-Za-z0-9_-]{1,40}$/;

export interface WishlistService {
  list(accountId?: string): Promise<HomeProduct[]>;
  add(input: { uuid: string; sellerId?: string }): Promise<void>;
  remove(uuid: string): Promise<void>;
}

export interface WishlistServiceDependencies {
  api: ApiClient;
  session: SessionStorage;
}

/** Wishlist rows hold the product under `item`; older rows are the product itself. */
export function normalizeWishlist(payload: unknown): HomeProduct[] {
  const data = isRecord(payload) ? payload.data : undefined;
  const rows = Array.isArray(data) ? data.filter(isRecord) : [];
  const seen = new Set<string>();
  const products: HomeProduct[] = [];

  rows.forEach((row, index) => {
    const product = normalizeProduct(isRecord(row.item) ? row.item : row, index);
    if (seen.has(product.id)) return;
    seen.add(product.id);
    products.push(product);
  });
  return products;
}

export function createWishlistService({
  api,
  session,
}: WishlistServiceDependencies): WishlistService {
  async function send<T>(options: Omit<ApiRequestOptions, 'token'>, fallback: string): Promise<T> {
    const stored = await session.read();
    if (!stored) {
      throw new AppError('AUTH_INVALID_SESSION', 'No session', {
        userMessage: 'Please sign in to use your wishlist.',
      });
    }

    try {
      return await api.request<T>({ ...options, token: stored.accessToken });
    } catch (error) {
      if (
        isAppError(error) &&
        error.status !== undefined &&
        error.status < 500 &&
        error.status !== 401
      ) {
        throw new AppError('ACCOUNT_REQUEST_FAILED', 'Wishlist request was rejected', {
          status: error.status,
          userMessage: error.serverMessages[0] ?? fallback,
        });
      }
      throw error;
    }
  }

  function assertUuid(uuid: string): void {
    if (!PRODUCT_UUID.test(uuid)) {
      throw new AppError('ACCOUNT_REQUEST_FAILED', 'Invalid product id', {
        userMessage: 'That product is not available.',
      });
    }
  }

  function assertAccepted(payload: unknown, fallback: string): void {
    const status = isRecord(payload) ? payload.status : undefined;
    if (status === 0 || status === false) {
      throw new AppError('ACCOUNT_REQUEST_FAILED', 'Wishlist request returned a failure status', {
        userMessage: fallback,
      });
    }
  }

  return {
    async list(accountId) {
      const payload = await send<unknown>(
        {
          method: 'POST',
          path: API_ENDPOINTS.commerce.wishlist,
          body: {
            fields: [
              'id',
              'uuid',
              'name',
              'price',
              'discount',
              'discount_unit',
              'moq',
              'total_qty',
              'um',
            ],
            with: ['item.images', 'item.category', 'item.brand'],
            limit: WISHLIST_LIMIT,
            orderby: { created_at: 'DESC' },
            ...(accountId ? { owner_id: accountId } : {}),
          },
        },
        'Your wishlist could not be loaded.',
      );
      return normalizeWishlist(payload);
    },

    async add({ uuid, sellerId }) {
      assertUuid(uuid);
      const payload = await send<unknown>(
        {
          method: 'POST',
          path: API_ENDPOINTS.commerce.addWishlist,
          body: { item_uuid: uuid, ...(sellerId ? { owner_id: sellerId } : {}) },
        },
        'That product could not be saved to your wishlist.',
      );
      assertAccepted(payload, 'That product could not be saved to your wishlist.');
    },

    async remove(uuid) {
      assertUuid(uuid);
      const payload = await send<unknown>(
        {
          method: 'POST',
          path: API_ENDPOINTS.commerce.removeWishlist.replace(':uuid', encodeURIComponent(uuid)),
          body: { uuid },
        },
        'That product could not be removed from your wishlist.',
      );
      assertAccepted(payload, 'That product could not be removed from your wishlist.');
    },
  };
}
