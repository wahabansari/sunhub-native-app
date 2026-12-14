import {
  idValue,
  isPerWatt,
  isRecord,
  numberValue,
  pageInfo,
  recordFrom,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import type { ChatMessage, ChatSender, TraderOffer, TraderPage, TraderRole } from '@/types/trader';

function rowsOf(payload: unknown): Record<string, unknown>[] {
  const data = isRecord(payload) ? payload.data : undefined;
  return Array.isArray(data) ? data.filter(isRecord) : [];
}

/** Rows come as `{ offer_id, listing: {...} }` or with the same fields at the top level. */
export function normalizeOffers(payload: unknown): TraderPage<TraderOffer> {
  const items: TraderOffer[] = [];

  for (const row of rowsOf(payload)) {
    const listing = isRecord(row.listing) ? row.listing : row;
    const listingId = idValue(listing.listing_id ?? row.listing_id, '');
    if (!listingId) continue;

    const offerId = idValue(row.offer_id ?? listing.offer_id, '');
    const price = numberValue(listing.seller_price ?? row.seller_price, 0);

    items.push({
      offerId: offerId || undefined,
      listingId,
      title: stringValue(listing.title ?? row.title, 'Deal'),
      price: price > 0 ? price : undefined,
      perWatt: isPerWatt(listing.listing_type ?? row.listing_type),
      status: stringValue(listing.status ?? row.status),
      updatedAt:
        stringValue(listing.offer_updated_date ?? row.offer_updated_date ?? listing.createdAt) ||
        undefined,
      reason: stringValue(listing.reason ?? row.reason) || undefined,
    });
  }

  const info = pageInfo(payload, items.length);
  return { items, page: info.page, hasMore: info.hasMore };
}

function senderOf(raw: unknown, kind: string, viewer: TraderRole): ChatSender {
  const from = stringValue(raw).toLowerCase();
  if (kind.toLowerCase() === 'system') return 'system';
  return from === viewer ? 'me' : 'sunhub';
}

const KIND_LABELS: Record<string, string> = {
  offer: 'Offer update',
  shipping_quote: 'Shipping quote',
  quote: 'Quote',
  contract: 'Contract update',
};

function textOf(row: Record<string, unknown>, kind: string): string {
  const text = stringValue(row.message);
  if (text) return text;
  return KIND_LABELS[kind.toLowerCase()] ?? '';
}

export function sortMessages(messages: ChatMessage[]): ChatMessage[] {
  const withTime = (message: ChatMessage) => (message.at ? Date.parse(message.at) : Number.NaN);
  return [...messages].sort((a, b) => {
    const left = withTime(a);
    const right = withTime(b);
    return Number.isNaN(left) || Number.isNaN(right) ? 0 : left - right;
  });
}

/** Messages of one chat page, oldest first. Rows with nothing to show are dropped. */
export function normalizeMessages(payload: unknown, viewer: TraderRole = 'buyer'): ChatMessage[] {
  const data = isRecord(payload) ? recordFrom(payload.data) : {};
  const rows = Array.isArray(data.chatBox) ? data.chatBox.filter(isRecord) : [];
  const messages: ChatMessage[] = [];

  rows.forEach((row, index) => {
    const kind = stringValue(row.chat_type, 'Message');
    const text = textOf(row, kind);
    if (!text) return;

    const at = stringValue(row.updatedAt ?? row.createdAt ?? row.updated_at) || undefined;
    messages.push({
      id: idValue(row._id ?? row.id, '') || `${at ?? 'm'}-${index}-${text.slice(0, 24)}`,
      from: senderOf(row.msg_from, kind, viewer),
      text,
      at,
    });
  });

  return sortMessages(messages);
}

/** Merges chat pages without duplicates; later lists win for messages they both hold. */
export function mergeMessages(...lists: ChatMessage[][]): ChatMessage[] {
  const byId = new Map<string, ChatMessage>();
  for (const list of lists) for (const message of list) byId.set(message.id, message);
  return sortMessages([...byId.values()]);
}

/** The offer id a deal inquiry returns, whether it sits under `data` or at the top level. */
export function parseOfferId(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;
  const id = idValue(recordFrom(payload.data).offer_id ?? payload.offer_id, '');
  return id || undefined;
}
