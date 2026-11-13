import {
  idValue,
  isRecord,
  mediaUrl,
  recordFrom,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import type { Project, Store } from '@/types/storefront';

function rows(payload: unknown): unknown[] {
  return isRecord(payload) && Array.isArray(payload.data) ? payload.data : [];
}

/** An image row is `{ path }` (sometimes only a thumbnail path) or a plain string. */
function imageUrl(value: unknown): string | undefined {
  const path = typeof value === 'string' ? value.trim() : stringValue(recordFrom(value).path);
  return path ? mediaUrl(path) : undefined;
}

function imageUrls(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  return list.map(imageUrl).filter((url): url is string => Boolean(url));
}

function namesOf(value: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  return list.map((entry) => stringValue(recordFrom(entry).name)).filter(Boolean);
}

/** The first store in the reply, or null when the seller has no public storefront. */
export function normalizeStore(payload: unknown): Store | null {
  const record = recordFrom(rows(payload)[0]);
  const id = idValue(record.id, '');
  const sellerId = idValue(record.user_id, '');
  if (!id || !sellerId) return null;

  return {
    id,
    sellerId,
    name: stringValue(record.name),
    title: stringValue(record.title),
    subtitle: stringValue(record.subtitle),
    about: stringValue(record.about),
    vision: stringValue(record.company_vision),
    email: stringValue(record.email),
    phone: stringValue(record.phone),
    website: stringValue(record.website),
    address: stringValue(record.address),
    services: namesOf(record.seller_detail_services),
    coverage: namesOf(record.seller_detail_coverage_area),
    logoUrl: imageUrls(record.profile_images)[0],
    coverUrl: imageUrls(record.background_images)[0],
  };
}

function normalizeProject(row: unknown): Project | null {
  const record = recordFrom(row);
  const id = idValue(record.id, '');
  if (!id) return null;
  return {
    id,
    sellerId: idValue(record.user_id, ''),
    title: stringValue(record.title),
    service: stringValue(record.service_type),
    category: stringValue(record.category),
    location: stringValue(record.location),
    description: stringValue(record.description),
    imageUrls: imageUrls(record.images),
  };
}

export function normalizeProjects(payload: unknown): Project[] {
  return rows(payload)
    .map(normalizeProject)
    .filter((project): project is Project => project !== null);
}
