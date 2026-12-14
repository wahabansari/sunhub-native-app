import {
  idValue,
  isPerWatt,
  isRecord,
  numberValue,
  pageInfo,
  recordFrom,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import type { PayoutAccount, SalesMetric, SellerDeal } from '@/types/seller';
import type { TraderPage } from '@/types/trader';

const MONEY_WORDS = /(revenue|sales|amount|total|earning|payout|fee|balance)/i;

/** "total_orders" becomes "Total orders". */
function labelOf(key: string): string {
  const text = key.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function isNumeric(value: unknown): boolean {
  if (typeof value === 'number') return Number.isFinite(value);
  return typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value));
}

/** Reads the snapshot: an object of label to number; entries that are not numbers are ignored. */
export function normalizeSnapshot(payload: unknown): SalesMetric[] {
  const data = isRecord(payload) ? payload.data : undefined;
  if (!isRecord(data)) return [];

  return Object.entries(data)
    .filter(([, value]) => isNumeric(value))
    .map(([key, value]) => ({ key, label: labelOf(key), value: numberValue(value) }));
}

export function isMoneyMetric(metric: SalesMetric): boolean {
  return MONEY_WORDS.test(metric.key);
}

/** The payout account the profile reports, or null when the seller has not created one. */
export function normalizePayoutAccount(profilePayload: unknown): PayoutAccount | null {
  const data = isRecord(profilePayload) ? recordFrom(profilePayload.data) : {};
  const account = recordFrom(data.payout_account);
  if (!Object.keys(account).length) return null;

  return {
    id: idValue(account.id, '') || undefined,
    businessName: stringValue(account.business_name),
    businessType: stringValue(account.business_type),
    website: stringValue(account.business_url ?? account.business_website),
  };
}

/**
 * The Stripe onboarding link, wherever the API put it. Only an https link on a Stripe host is returned,
 * so a bad response can never send the seller to another site.
 */
export function parseOnboardingUrl(payload: unknown): string | null {
  const data = isRecord(payload) ? payload.data : undefined;
  const container = recordFrom(data);
  const candidate =
    (typeof data === 'string' ? data : '') ||
    stringValue(container.url) ||
    stringValue(recordFrom(container.onboarding_url).url) ||
    stringValue(container.onboarding_url);

  const match = /^https:\/\/([a-z0-9.-]+)(?:[/:?#]|$)/i.exec(candidate);
  if (!match) return null;
  const host = match[1].toLowerCase();
  return host === 'stripe.com' || host.endsWith('.stripe.com') ? candidate : null;
}

export function normalizeSellerDeals(payload: unknown): TraderPage<SellerDeal> {
  const data = isRecord(payload) ? payload.data : undefined;
  const rows = Array.isArray(data) ? data.filter(isRecord) : [];
  const items: SellerDeal[] = [];

  for (const row of rows) {
    const listingId = idValue(row.listing_id, '');
    if (!listingId) continue;
    const price = numberValue(row.seller_price, 0);

    items.push({
      listingId,
      title: stringValue(row.title ?? row.seller_central_title, 'Deal'),
      price: price > 0 ? price : undefined,
      perWatt: isPerWatt(row.listing_type),
      status: stringValue(row.status),
      createdAt: stringValue(row.createdAt) || undefined,
      updatedAt: stringValue(row.updatedAt) || undefined,
      offerCount: Array.isArray(row.offers) ? row.offers.length : 0,
    });
  }

  const info = pageInfo(payload, items.length);
  return { items, page: info.page, hasMore: info.hasMore };
}
