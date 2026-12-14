import { isRecord, normalizeDeal, pageInfo } from '@/services/catalog/catalog-normalizers';
import type { ApiClient } from '@/services/api/api-client';
import type { AuthedSender } from '@/services/api/authed-sender';
import type {
  CustomOrderSummary,
  StoreQuery,
  StoreSort,
  StoreSummary,
  Video,
  VideoCategory,
} from '@/types/discover';
import type { HomeDeal } from '@/types/home';
import type { ResultPage } from '@/types/listing';

import {
  dataRows,
  normalizeCustomOrders,
  normalizeStores,
  normalizeVideoCategories,
  normalizeVideos,
} from './discover-mappers';

export const DISCOVER_PAGE_SIZE = 12;

const STORE_LIST_PATH = '/client/store/front/listing';
const STORE_SAVE_PATH = '/client/store/front/favourite';
const STORE_SAVED_PATH = '/client/store/front/favourite/list';
const VIDEO_PATH = '/client/videos/search';
const VIDEO_CATEGORY_PATH = '/client/video/categories/search';
const CUSTOM_ORDER_PATH = '/client/custom/order/list';
const EXCLUSIVE_PATH = '/listing/exclusive';

const STORE_FIELDS = ['id', 'user_id', 'name', 'title', 'phone', 'address', 'uuid'];

function storeOrder(sort: StoreSort): Record<string, string> {
  if (sort === 'az') return { orderby_title: 'ASC' };
  if (sort === 'za') return { orderby_title: 'DESC' };
  if (sort === 'popular') return { orderby_popular: 'DESC' };
  return { orderby_recent: 'DESC' };
}

export function buildStoreBody(query: StoreQuery, page: number): Record<string, unknown> {
  const search = query.search.trim();
  return {
    fields: STORE_FIELDS,
    with: ['profile_images', 'seller_detail_services'],
    limit: DISCOVER_PAGE_SIZE,
    page,
    ...storeOrder(query.sort),
    ...(search ? { search } : {}),
    ...(query.service ? { seller_detail_services: [query.service] } : {}),
  };
}

/** Uses the server's pagination block; without one, a full page means there may be another. */
function toPage<T>(payload: unknown, items: T[], page: number, rowCount: number): ResultPage<T> {
  if (isRecord(payload) && isRecord(payload.pagination)) {
    return { items, ...pageInfo(payload, items.length) };
  }
  return { items, total: items.length, page, hasMore: rowCount >= DISCOVER_PAGE_SIZE };
}

export interface DiscoverService {
  searchStores(query: StoreQuery, page: number): Promise<ResultPage<StoreSummary>>;
  savedStores(): Promise<StoreSummary[]>;
  /** Saves the store, or removes it when it is already saved. */
  toggleSavedStore(storeId: string): Promise<void>;
  listVideos(categoryId: string, search: string, page: number): Promise<ResultPage<Video>>;
  listVideoCategories(): Promise<VideoCategory[]>;
  listCustomOrders(search: string, page: number): Promise<ResultPage<CustomOrderSummary>>;
  listExclusiveDeals(listingType: string): Promise<HomeDeal[]>;
}

export function createDiscoverService(
  api: ApiClient,
  send: AuthedSender,
  broker: ApiClient | null,
  readToken: () => Promise<string | null> = async () => null,
): DiscoverService {
  const post = (path: string, body: Record<string, unknown>) =>
    api.request<unknown>({ method: 'POST', path, body });

  return {
    async searchStores(query, page) {
      const payload = await post(STORE_LIST_PATH, buildStoreBody(query, page));
      return toPage(payload, normalizeStores(payload), page, dataRows(payload).length);
    },

    async savedStores() {
      return normalizeStores(
        await send(
          { method: 'POST', path: STORE_SAVED_PATH, body: {} },
          'Your saved stores could not be loaded.',
        ),
      );
    },

    async toggleSavedStore(storeId) {
      await send(
        { method: 'POST', path: STORE_SAVE_PATH, body: { seller_detail_id: Number(storeId) } },
        'That store could not be updated.',
      );
    },

    async listVideos(categoryId, search, page) {
      const where: unknown[] = [['status', true]];
      if (categoryId) where.unshift(['video_category_id', categoryId]);
      const term = search.trim();
      const payload = await post(VIDEO_PATH, {
        fields: [
          'id',
          'title',
          'video_category_id',
          'video_thumbnail',
          'video_file_url',
          'video_duration',
          'description',
          'status',
          'created_at',
        ],
        with: ['video_category'],
        limit: DISCOVER_PAGE_SIZE,
        page,
        where,
        ...(term ? { search: { value: term, fields: ['title'] } } : {}),
      });
      return toPage(payload, normalizeVideos(payload), page, dataRows(payload).length);
    },

    async listVideoCategories() {
      return normalizeVideoCategories(
        await post(VIDEO_CATEGORY_PATH, {
          fields: ['id', 'category_name', 'order', 'status'],
          limit: 15,
          where: [['status', true]],
          orderby: { id: 'DESC' },
        }),
      );
    },

    async listCustomOrders(search, page) {
      const words = search.trim().replace(/[+\-<>()~*"@]/g, ' ');
      const terms = words.split(/\s+/).filter(Boolean);
      const payload = await post(CUSTOM_ORDER_PATH, {
        // Only what the public list shows: the requester's contact details are not asked for.
        fields: ['id', 'order_title', 'status', 'city', 'state', 'created_at'],
        with: ['custom_order_items.item'],
        where_in: [{ field: 'status', value: ['completed', 'active', 'inprogress'] }],
        limit: DISCOVER_PAGE_SIZE,
        page,
        orderby: { id: 'DESC' },
        ...(terms.length
          ? { query: { value: terms.map((t) => `+*${t}*`).join(' '), fields: ['order_title'] } }
          : {}),
      });
      return toPage(payload, normalizeCustomOrders(payload), page, dataRows(payload).length);
    },

    async listExclusiveDeals(listingType) {
      if (!broker) return [];
      const payload = await broker.request<unknown>({
        method: 'GET',
        path: `${EXCLUSIVE_PATH}?listingType=${encodeURIComponent(listingType)}&search=`,
        // Prices are only included for a signed-in user.
        token: await readToken(),
      });
      // These rows also carry an internal `id`; the listing page opens by `listing_id`.
      return dataRows(payload).map((row, index) =>
        normalizeDeal({ ...row, id: row.listing_id ?? row.id }, index),
      );
    },
  };
}
