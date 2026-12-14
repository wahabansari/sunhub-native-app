import { describe, expect, it, vi } from 'vitest';

process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.example.com';

const {
  isMoneyMetric,
  normalizePayoutAccount,
  normalizeSellerDeals,
  normalizeSnapshot,
  parseOnboardingUrl,
} = await import('@/services/seller/seller-mappers');
const { createSellerService, normalizeWebsite } = await import('@/services/seller/seller-service');
const { normalizeMessages } = await import('@/services/trader/trader-mappers');
const { AppError } = await import('@/errors/app-error');

function setup(token: string | null = 'tok') {
  const api = { request: vi.fn() };
  const broker = { request: vi.fn() };
  const service = createSellerService({
    api: api as never,
    broker: broker as never,
    session: {
      read: vi.fn().mockResolvedValue(token ? { accessToken: token, roles: [] } : null),
      write: vi.fn(),
      clear: vi.fn(),
    },
  });
  return { service, api, broker };
}

describe('sales snapshot', () => {
  it('reads numeric entries, labels them and spots money values', () => {
    const metrics = normalizeSnapshot({
      data: { total_orders: 12, revenue: '3450.5', note: 'n/a', customers: null },
    });

    expect(metrics.map((metric) => [metric.key, metric.label, metric.value])).toEqual([
      ['total_orders', 'Total orders', 12],
      ['revenue', 'Revenue', 3450.5],
    ]);
    expect(metrics.map(isMoneyMetric)).toEqual([true, true]);
    expect(isMoneyMetric({ key: 'customers', label: 'Customers', value: 3 })).toBe(false);
    expect(normalizeSnapshot({ data: [] })).toEqual([]);
  });
});

describe('payout account and Stripe link', () => {
  it('reads the payout account from the profile, or null without one', () => {
    expect(
      normalizePayoutAccount({
        data: {
          payout_account: {
            id: 4,
            business_name: 'Sun Co',
            business_type: 'company',
            business_url: 'https://sun.co',
          },
        },
      }),
    ).toEqual({
      id: '4',
      businessName: 'Sun Co',
      businessType: 'company',
      website: 'https://sun.co',
    });
    expect(normalizePayoutAccount({ data: { payout_account: null } })).toBeNull();
    expect(normalizePayoutAccount({})).toBeNull();
  });

  it('accepts only https links on a Stripe host', () => {
    const url = 'https://connect.stripe.com/setup/e/abc';
    expect(parseOnboardingUrl({ data: { url } })).toBe(url);
    expect(parseOnboardingUrl({ data: { onboarding_url: { url } } })).toBe(url);
    expect(parseOnboardingUrl({ data: url })).toBe(url);
    expect(parseOnboardingUrl({ data: { url: 'http://connect.stripe.com/x' } })).toBeNull();
    expect(parseOnboardingUrl({ data: { url: 'https://stripe.com.evil.example/x' } })).toBeNull();
    expect(parseOnboardingUrl({ data: { url: 'https://evil.example/stripe.com' } })).toBeNull();
    expect(parseOnboardingUrl({ data: { url: 'javascript:alert(1)' } })).toBeNull();
    expect(parseOnboardingUrl({})).toBeNull();
  });

  it('normalises a typed website', () => {
    expect(normalizeWebsite('example.com')).toBe('https://example.com');
    expect(normalizeWebsite(' https://shop.example.com/a ')).toBe('https://shop.example.com/a');
    expect(normalizeWebsite('not a site')).toBeNull();
    expect(normalizeWebsite('')).toBeNull();
  });
});

describe('seller deals and chat', () => {
  it('reads deal rows with their offer counts and paging', () => {
    const units = normalizeSellerDeals({
      data: [
        { listing_id: 'B1', listing_type: 'batteries', seller_price: 19550 },
        { listing_id: 'P1', listing_type: 'panels', seller_price: 0.2 },
      ],
    });
    expect(units.items.map((deal) => deal.perWatt)).toEqual([false, true]);

    const page = normalizeSellerDeals({
      data: [
        { listing_id: 'L1', title: 'Trina', seller_price: 0.2, status: 'Active', offers: [{}, {}] },
        { listing_id: 'L2', seller_central_title: 'Fallback title' },
        { title: 'No id' },
      ],
      pagination: { current_page: 2, last_page: 2 },
    });

    expect(page.hasMore).toBe(false);
    expect(page.items).toMatchObject([
      { listingId: 'L1', title: 'Trina', price: 0.2, status: 'Active', offerCount: 2 },
      { listingId: 'L2', title: 'Fallback title', offerCount: 0 },
    ]);
  });

  it('labels the reader as "me" in the chat and the other side as Sunhub', () => {
    const payload = {
      data: {
        chatBox: [
          {
            _id: '1',
            msg_from: 'Seller',
            chat_type: 'Message',
            message: 'My reply',
            updatedAt: '2026-11-11T10:00:00Z',
          },
          {
            _id: '2',
            msg_from: 'Buyer',
            chat_type: 'Message',
            message: 'Question',
            updatedAt: '2026-11-11T09:00:00Z',
          },
        ],
      },
    };

    expect(normalizeMessages(payload, 'seller').map((message) => message.from)).toEqual([
      'sunhub',
      'me',
    ]);
    expect(normalizeMessages(payload, 'buyer').map((message) => message.from)).toEqual([
      'me',
      'sunhub',
    ]);
  });
});

describe('seller service', () => {
  it('turns products on or off with the bulk status payload and drops bad ids', async () => {
    const { service, api } = setup();
    api.request.mockResolvedValue({ status: 1 });

    await service.setProductsActive(['A1', '../x'], false);

    expect(api.request.mock.calls[0][0]).toMatchObject({
      method: 'PUT',
      path: '/client/my/items/bulk/change-status',
      token: 'tok',
      body: { items: [{ uuid: 'A1' }], status: 0 },
    });
    await expect(service.setProductsActive(['../x'], true)).rejects.toMatchObject({
      userMessage: 'Choose a product first.',
    });
  });

  it('changes a deal status and lists deals through the broker', async () => {
    const { service, broker } = setup();
    broker.request.mockResolvedValue({ success: true, data: [] });

    await service.setDealStatus('L1', 'Inactive');
    await service.listDeals(2, ' trina ');

    expect(broker.request.mock.calls[0][0]).toMatchObject({
      method: 'PUT',
      path: 'listing/update-status',
      body: { listing_id: ['L1'], status: 'Inactive' },
    });
    expect(broker.request.mock.calls[1][0].path).toBe('listing?page=2&search=trina');
  });

  it('creates a payout account and returns only a Stripe link', async () => {
    const { service, api } = setup();
    api.request.mockResolvedValueOnce({
      status: 1,
      data: { onboarding_url: { url: 'https://connect.stripe.com/setup/e/abc' } },
    });

    await expect(
      service.createPayoutAccount({
        businessName: ' Sun Co ',
        businessType: 'company',
        website: 'sun.co',
      }),
    ).resolves.toBe('https://connect.stripe.com/setup/e/abc');
    expect(api.request.mock.calls[0][0]).toMatchObject({
      method: 'POST',
      path: '/client/payout/accounts',
      body: {
        country: 'us',
        business_name: 'Sun Co',
        business_type: 'company',
        business_website: 'https://sun.co',
      },
    });

    api.request.mockResolvedValueOnce({
      status: 1,
      data: { onboarding_url: { url: 'https://evil.example' } },
    });
    await expect(
      service.createPayoutAccount({
        businessName: 'A',
        businessType: 'individual',
        website: 'a.co',
      }),
    ).rejects.toMatchObject({ code: 'ACCOUNT_REQUEST_FAILED' });
    await expect(
      service.createPayoutAccount({
        businessName: '',
        businessType: 'individual',
        website: 'a.co',
      }),
    ).rejects.toMatchObject({ userMessage: 'Enter your business name.' });
  });

  it('needs a session, reports failures with the server message and keeps a 401', async () => {
    const guest = setup(null);
    await expect(guest.service.getSnapshot()).rejects.toMatchObject({
      code: 'AUTH_INVALID_SESSION',
    });

    const { service, api } = setup();
    api.request.mockRejectedValueOnce(
      new AppError('HTTP', 'bad', {
        status: 422,
        serverMessages: ['Add a business address first.'],
      }),
    );
    await expect(service.getOnboardingUrl()).rejects.toMatchObject({
      userMessage: 'Add a business address first.',
    });
    const expired = new AppError('HTTP', 'expired', { status: 401 });
    api.request.mockRejectedValueOnce(expired);
    await expect(service.getSnapshot()).rejects.toBe(expired);
  });
});
