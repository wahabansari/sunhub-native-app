import {
  idValue,
  isRecord,
  mediaUrl,
  numberValue,
  recordFrom,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import type { CustomOrderSummary, StoreSummary, Video, VideoCategory } from '@/types/discover';

export function dataRows(payload: unknown): Record<string, unknown>[] {
  const data = isRecord(payload) ? payload.data : undefined;
  return Array.isArray(data) ? data.filter(isRecord) : [];
}

function media(value: unknown): string | undefined {
  const path = stringValue(value).trim();
  return path ? mediaUrl(path) : undefined;
}

function firstImage(value: unknown): string | undefined {
  const first: unknown = Array.isArray(value) ? value[0] : undefined;
  return media(typeof first === 'string' ? first : recordFrom(first).path);
}

export function normalizeStores(payload: unknown): StoreSummary[] {
  return dataRows(payload)
    .map((row) => {
      const services = Array.isArray(row.seller_detail_services) ? row.seller_detail_services : [];
      return {
        id: idValue(row.id, ''),
        sellerId: idValue(row.user_id, ''),
        name: stringValue(row.name),
        title: stringValue(row.title),
        address: stringValue(row.address),
        phone: stringValue(row.phone),
        services: services.map((entry) => stringValue(recordFrom(entry).name)).filter(Boolean),
        logoUrl: firstImage(row.profile_images),
      };
    })
    .filter((store) => store.id && store.sellerId && (store.name || store.title));
}

export function normalizeVideos(payload: unknown): Video[] {
  return dataRows(payload)
    .map((row) => ({
      id: idValue(row.id, ''),
      title: stringValue(row.title),
      category: stringValue(recordFrom(row.video_category).category_name),
      duration: stringValue(row.video_duration),
      description: stringValue(row.description)
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
      thumbnailUrl: media(row.video_thumbnail),
      videoUrl: media(row.video_file_url),
    }))
    .filter((video) => video.id && video.title);
}

export function normalizeVideoCategories(payload: unknown): VideoCategory[] {
  return dataRows(payload)
    .map((row) => ({ id: idValue(row.id, ''), name: stringValue(row.category_name) }))
    .filter((category) => category.id && category.name);
}

export function normalizeCustomOrders(payload: unknown): CustomOrderSummary[] {
  return dataRows(payload)
    .map((row) => {
      const items = Array.isArray(row.custom_order_items) ? row.custom_order_items : [];
      return {
        id: idValue(row.id, ''),
        title: stringValue(row.order_title, 'Custom order'),
        status: stringValue(row.status, 'active'),
        location: [stringValue(row.city), stringValue(row.state)].filter(Boolean).join(', '),
        date: stringValue(row.created_at) || undefined,
        lines: items
          .filter(isRecord)
          .map((entry) => ({
            name: stringValue(entry.product_name) || stringValue(recordFrom(entry.item).name),
            qty: numberValue(entry.qty, 0),
          }))
          .filter((line) => line.name),
      };
    })
    .filter((order) => order.id);
}
