import { describe, expect, it, vi } from 'vitest';

import { safeTrackingUrl } from '@/utils/links';

process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.example.com';

const { normalizeTrackedOrder } = await import('@/services/orders/order-tracking');
const { createWishlistService, normalizeWishlist } =
  await import('@/services/wishlist/wishlist-service');
const { createTraderService } = await import('@/services/trader/trader-service');
const { mergeMessages, normalizeMessages, normalizeOffers, parseOfferId } =
  await import('@/services/trader/trader-mappers');
const { createReviewService, normalizeReviews } = await import('@/services/reviews/review-service');
const { AppError } = await import('@/errors/app-error');

const session = (token: string | null = 'tok') => ({
  read: vi.fn().mockResolvedValue(token ? { accessToken: token, roles: [] } : null),
  write: vi.fn(),
  clear: vi.fn(),
});

describe('tracking links and orders', () => {
  it('only accepts http(s) tracking links and adds a missing scheme', () => {
    expect(safeTrackingUrl('https://fedex.com/t?1')).toBe('https://fedex.com/t?1');
    expect(safeTrackingUrl('www.ups.com/track')).toBe('https://www.ups.com/track');
    expect(safeTrackingUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeTrackingUrl('sms:123')).toBeUndefined();
    expect(safeTrackingUrl('')).toBeUndefined();
    expect(safeTrackingUrl(5)).toBeUndefined();
  });

  it('reads the order and its items from a list or an object', () => {
    const order = {
      order_number: 'SH-9',
      created_at: '2026-11-11T10:00:00Z',
      order_items: [
        {
          qty: 2,
          status: 'shipped',
          tracking_number: '?trknbr=1Z999',
          tracking_url: 'fedex.com/track',
          item: { name: 'Panel', condition: 'pre_owned', brand: { name: 'Trina' } },
        },
      ],
    };

    for (const payload of [{ data: [order] }, { data: order }]) {
      expect(normalizeTrackedOrder(payload)).toMatchObject({
        number: 'SH-9',
        items: [
          {
            name: 'Panel',
            brand: 'Trina',
            condition: 'pre owned',
            qty: 2,
            trackingNumber: '1Z999',
            trackingUrl: 'https://fedex.com/track',
          },
        ],
      });
    }
    expect(normalizeTrackedOrder({ data: [] })).toBeNull();
  });
});

describe('wishlist', () => {
  it('reads products from wishlist rows and removes duplicates', () => {
    const products = normalizeWishlist({
      data: [
        { item: { uuid: 'A1', name: 'Panel', price: 10, total_qty: 3, um: 'pallet' } },
        { item: { uuid: 'A1', name: 'Panel again', price: 10 } },
        { uuid: 'B2', name: 'Bare row', price: 5 },
      ],
    });

    expect(products.map((product) => product.id)).toEqual(['A1', 'B2']);
    expect(products[0]).toMatchObject({ name: 'Panel', price: 10, stock: 3 });
  });

  it('adds with the seller id, removes by uuid, and needs a session', async () => {
    const request = vi.fn().mockResolvedValue({ status: 1 });
    const service = createWishlistService({ api: { request } as never, session: session() });

    await service.add({ uuid: 'A1', sellerId: '77' });
    await service.remove('A1');

    expect(request.mock.calls[0][0]).toMatchObject({
      path: '/client/wishlist',
      token: 'tok',
      body: { item_uuid: 'A1', owner_id: '77' },
    });
    expect(request.mock.calls[1][0]).toMatchObject({
      path: '/client/wishlist/A1/delete',
      body: { uuid: 'A1' },
    });

    const guest = createWishlistService({ api: { request } as never, session: session(null) });
    await expect(guest.list()).rejects.toMatchObject({ code: 'AUTH_INVALID_SESSION' });
    await expect(service.add({ uuid: '../x' })).rejects.toMatchObject({
      code: 'ACCOUNT_REQUEST_FAILED',
    });
  });
});

describe('trader offers and chat', () => {
  it('reads offer rows in both shapes and the offer id of an inquiry', () => {
    const page = normalizeOffers({
      data: [
        {
          offer_id: 55,
          listing: { listing_id: 'L1', title: 'Trina deal', seller_price: 0.21, status: 'bids' },
        },
        { listing_id: 'L2', title: 'Flat row' },
        { title: 'No listing id' },
      ],
      pagination: { current_page: 1, last_page: 3 },
    });

    const battery = normalizeOffers({
      data: [{ listing: { listing_id: 'B1', listing_type: 'batteries', seller_price: 19550 } }],
    });
    expect(battery.items[0].perWatt).toBe(false);
    expect(page.items[0].perWatt).toBe(true);

    expect(page.hasMore).toBe(true);
    expect(page.items).toMatchObject([
      { offerId: '55', listingId: 'L1', title: 'Trina deal', price: 0.21 },
      { listingId: 'L2', title: 'Flat row' },
    ]);
    expect(parseOfferId({ data: { offer_id: 9 } })).toBe('9');
    expect(parseOfferId({ offer_id: 'x' })).toBe('x');
    expect(parseOfferId({})).toBeUndefined();
  });

  it('reads messages oldest first, labels sender and merges pages without duplicates', () => {
    const newest = normalizeMessages({
      data: {
        chatBox: [
          {
            _id: 'm2',
            msg_from: 'Sunhub',
            chat_type: 'Message',
            message: 'Hello',
            updatedAt: '2026-11-11T10:02:00Z',
          },
          {
            _id: 'm1',
            msg_from: 'Buyer',
            chat_type: 'Message',
            message: 'Hi',
            updatedAt: '2026-11-11T10:01:00Z',
          },
          { _id: 'm3', msg_from: 'Sunhub', chat_type: 'Offer', updatedAt: '2026-11-11T10:03:00Z' },
          { _id: 'm4', msg_from: 'Sunhub', chat_type: 'Message', message: '  ' },
        ],
      },
    });

    expect(newest.map((message) => [message.id, message.from, message.text])).toEqual([
      ['m1', 'me', 'Hi'],
      ['m2', 'sunhub', 'Hello'],
      ['m3', 'sunhub', 'Offer update'],
    ]);
    const merged = mergeMessages(newest.slice(0, 1), newest);
    expect(merged.map((message) => message.id)).toEqual(['m1', 'm2', 'm3']);
  });

  it('requests the buyer lists, sends to Sunhub and refuses empty or odd ids', async () => {
    const request = vi.fn().mockResolvedValue({ success: true, data: [] });
    const service = createTraderService({ broker: { request } as never, session: session() });

    await service.listOffers('bids', 2);
    await service.sendMessage('55', '  Need a quote  ');
    await service.markRead('55');

    expect(request.mock.calls[0][0].path).toContain(
      'listing/user-deals?status=bids&role=buyer&page=2',
    );
    expect(request.mock.calls[1][0]).toMatchObject({
      method: 'PUT',
      path: 'offer/send-msg/55',
      body: { to: 'Sunhub', msg: 'Need a quote' },
      token: 'tok',
    });
    expect(request.mock.calls[2][0]).toMatchObject({ method: 'PUT', path: 'offer/msg-read/55' });
    await expect(service.sendMessage('55', '   ')).rejects.toMatchObject({
      userMessage: 'Type a message first.',
    });
    await expect(service.getMessages('../1', 1)).rejects.toMatchObject({
      code: 'ACCOUNT_REQUEST_FAILED',
    });
  });

  it('starts a chat, and opens the existing one when the buyer already bid', async () => {
    const request = vi.fn().mockResolvedValueOnce({ success: true, data: { offer_id: 12 } });
    const service = createTraderService({ broker: { request } as never, session: session() });
    await expect(service.startChat('L1')).resolves.toBe('12');
    expect(request.mock.calls[0][0]).toMatchObject({ method: 'POST', path: 'listing/inquiry/L1' });

    request
      .mockResolvedValueOnce({ success: false, message: 'You have already bid on this deal.' })
      .mockResolvedValueOnce({
        success: true,
        data: [{ offer_id: 31, listing: { listing_id: 'L1', title: 'T' } }],
      });
    await expect(service.startChat('L1')).resolves.toBe('31');
  });

  it('is unavailable without a broker and keeps a 401 as an expired session', async () => {
    const offline = createTraderService({ broker: null, session: session() });
    await expect(offline.listOffers('bids', 1)).rejects.toMatchObject({
      userMessage: 'Trader chat is not available.',
    });

    const expired = new AppError('HTTP', 'expired', { status: 401 });
    const service = createTraderService({
      broker: { request: vi.fn().mockRejectedValue(expired) } as never,
      session: session(),
    });
    await expect(service.listOffers('bids', 1)).rejects.toBe(expired);
  });
});

describe('product reviews', () => {
  it('reads reviews and drops empty ones', () => {
    expect(
      normalizeReviews({
        data: [
          { id: 1, fullname: 'Jo', comment: 'Great', rate: 5, created_at: '2026-11-11T10:00:00Z' },
          { id: 2, rate: 9, comment: 'Clamped' },
          { id: 3 },
        ],
      }).map((review) => [review.id, review.author, review.rating]),
    ).toEqual([
      ['1', 'Jo', 5],
      ['2', 'Verified buyer', 5],
    ]);
  });

  it('creates with POST, edits with PUT and validates before sending', async () => {
    const request = vi.fn().mockResolvedValue({ status: 1 });
    const service = createReviewService({ api: { request } as never, session: session() });

    await service.submit('A1', { rating: 4, comment: ' Solid ' });
    await service.submit('A1', { rating: 5, comment: 'Better' }, '42');

    expect(request.mock.calls[0][0]).toMatchObject({
      method: 'POST',
      path: '/client/items/A1/reviews',
      body: { rate: 4, comment: 'Solid' },
      token: 'tok',
    });
    expect(request.mock.calls[1][0]).toMatchObject({
      method: 'PUT',
      path: '/client/items/A1/reviews/42',
    });

    await expect(service.submit('A1', { rating: 0, comment: 'x' })).rejects.toMatchObject({
      userMessage: 'Choose a rating from 1 to 5 stars.',
    });
    await expect(service.submit('A1', { rating: 3, comment: ' ' })).rejects.toMatchObject({
      userMessage: 'Write a few words about the product.',
    });
    await expect(service.submit('A1', { rating: 3, comment: 'x' }, 'abc')).rejects.toMatchObject({
      userMessage: 'That review could not be found.',
    });
    expect(request).toHaveBeenCalledTimes(2);
  });
});
