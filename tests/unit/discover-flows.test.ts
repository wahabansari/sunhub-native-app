import { describe, expect, it, vi } from 'vitest';

process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.example.com';

const { createAuthedSender } = await import('@/services/api/authed-sender');
const { createDiscoverService, buildStoreBody } =
  await import('@/services/discover/discover-service');
const { createRequestService } = await import('@/services/discover/request-service');
const { normalizeCustomOrders, normalizeStores } =
  await import('@/services/discover/discover-mappers');
const { CONTENT_PAGES, contentPage } = await import('@/constants/content-pages');
const { INFO_GROUPS } = await import('@/constants/info-pages');
const { panelCost } = await import('@/utils/calculator');
const { purchasedProducts } = await import('@/utils/purchases');
const { validateCustomOrder } = await import('@/validation/requests');

function session(token: string | null = 'tok') {
  return {
    read: vi.fn().mockResolvedValue(token ? { accessToken: token, roles: [] } : null),
    write: vi.fn(),
    clear: vi.fn(),
  };
}

function discover(reply: unknown = { status: 1, data: [] }, token: string | null = 'tok') {
  const api = { request: vi.fn().mockResolvedValue(reply) };
  const send = createAuthedSender(api as never, session(token) as never);
  return { api, service: createDiscoverService(api as never, send, null) };
}

function requests(reply: unknown = { status: true }) {
  const api = { request: vi.fn().mockResolvedValue(reply) };
  return { api, service: createRequestService(api as never, session(null) as never) };
}

const order = {
  title: 'Barn roof',
  items: [
    { itemId: 'abc', name: 'Panel', qty: 4 },
    { name: 'Rail', qty: 2 },
  ],
  stateName: 'Ohio',
  city: 'Cleveland',
  zip: '44114',
  address: '1 Sun St',
  name: 'Sam Lee',
  email: 'sam@example.com',
  phone: '(216) 555-0100',
  company: '',
  notes: '',
};

describe('storefront directory', () => {
  it('builds the search body from the chosen sort and service', () => {
    const body = buildStoreBody({ search: ' sun ', service: 'Solar Design', sort: 'az' }, 2);
    expect(body).toMatchObject({
      search: 'sun',
      page: 2,
      orderby_title: 'ASC',
      seller_detail_services: ['Solar Design'],
    });
  });

  it('keeps only stores that can be opened', () => {
    const stores = normalizeStores({
      data: [
        { id: 1, user_id: 9, title: 'Sun Co', seller_detail_services: [{ name: 'Design' }] },
        { id: 2, title: 'No owner' },
      ],
    });
    expect(stores).toHaveLength(1);
    expect(stores[0]).toMatchObject({ id: '1', sellerId: '9', services: ['Design'] });
  });

  it('saves a store by its numeric id as the signed-in user', async () => {
    const { api, service } = discover({ status: 1 });
    await service.toggleSavedStore('12');
    expect(api.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/client/store/front/favourite',
      body: { seller_detail_id: 12 },
      token: 'tok',
    });
  });

  it('asks a guest to sign in before listing saved stores', async () => {
    const { api, service } = discover(undefined, null);
    await expect(service.savedStores()).rejects.toMatchObject({
      userMessage: 'Please sign in to continue.',
    });
    expect(api.request).not.toHaveBeenCalled();
  });
});

describe('exclusive deals', () => {
  it('asks with the session token so a signed-in user gets prices', async () => {
    const broker = { request: vi.fn().mockResolvedValue({ data: [] }) };
    const service = createDiscoverService(
      { request: vi.fn() } as never,
      vi.fn() as never,
      broker as never,
      async () => 'tok',
    );
    await service.listExclusiveDeals('panels');
    expect(broker.request).toHaveBeenCalledWith(expect.objectContaining({ token: 'tok' }));
  });

  it('shows no discount when the price is withheld', async () => {
    const broker = {
      request: vi.fn().mockResolvedValue({ data: [{ listing_id: 'L1', msrp: 17 }] }),
    };
    const service = createDiscoverService({} as never, vi.fn() as never, broker as never);
    const [deal] = await service.listExclusiveDeals('panels');
    expect(deal?.compareAt).toBeUndefined();
  });

  it('opens a deal by its listing id, not the row id', async () => {
    const api = { request: vi.fn() };
    const broker = {
      request: vi
        .fn()
        .mockResolvedValue({ data: [{ id: 'row', listing_id: 'L1', title: 'Deal' }] }),
    };
    const service = createDiscoverService(api as never, vi.fn() as never, broker as never);
    const [deal] = await service.listExclusiveDeals('panels');
    expect(deal?.id).toBe('L1');
  });
});

describe('custom order list', () => {
  it('never asks for the requester contact details', async () => {
    const { api, service } = discover();
    await service.listCustomOrders('barn', 1);
    const body = api.request.mock.calls[0]?.[0].body as { fields: string[] };
    expect(body.fields.join()).not.toMatch(/user_|address|zip/);
  });

  it('reads the products wanted', () => {
    const [first] = normalizeCustomOrders({
      data: [
        {
          id: 3,
          order_title: 'Roof',
          city: 'Austin',
          state: 'Texas',
          custom_order_items: [{ item: { name: 'Panel' }, qty: '6' }],
        },
      ],
    });
    expect(first).toMatchObject({ location: 'Austin, Texas', lines: [{ name: 'Panel', qty: 6 }] });
  });
});

describe('request forms', () => {
  it('sends a custom order with digits-only phone and product links', async () => {
    const { api, service } = requests();
    await service.sendCustomOrder(order, 'https://www.example.com');
    const body = api.request.mock.calls[0]?.[0].body as Record<string, unknown>;
    expect(body.user_phone).toBe('2165550100');
    expect(body.state).toBe('Ohio');
    expect(body.items).toEqual([
      {
        item_id: 'abc',
        product_name: 'Panel',
        qty: 4,
        url: 'https://www.example.com/shop/product/abc',
      },
      { product_name: 'Rail', qty: 2 },
    ]);
  });

  it('does not send an order without products', async () => {
    const { api, service } = requests();
    await expect(service.sendCustomOrder({ ...order, items: [] }, 'x')).rejects.toMatchObject({
      userMessage: 'Add at least one product.',
    });
    expect(api.request).not.toHaveBeenCalled();
  });

  it('sends the RV answers as the text the team reads', async () => {
    const { api, service } = requests();
    const answers = [{ question: 'What do you want?', answer: 'Solar' }];
    await service.sendRvSurvey({ ...order, message: '', answers });
    const body = api.request.mock.calls[0]?.[0].body as Record<string, string>;
    expect(JSON.parse(body.description ?? '')).toEqual(answers);
  });

  it('shows the server message when a request is refused', async () => {
    const { service } = requests({ status: 0, message: 'Try later' });
    await expect(
      service.sendAdvertising({ ...order, category: 'Agency Offering', budget: '', details: '' }),
    ).rejects.toMatchObject({ userMessage: 'Try later' });
  });

  it('flags a bad ZIP code and phone', () => {
    const errors = validateCustomOrder({ ...order, zip: '441', phone: '12' });
    expect(Object.keys(errors).sort()).toEqual(['phone', 'zip']);
  });
});

describe('calculator and reviews helpers', () => {
  it('prices a set of panels', () => {
    expect(panelCost(450, 0.28, 30)).toEqual({ perPanel: 126, total: 3780, kilowatts: 13.5 });
    expect(panelCost(450, 0, 30)).toBeNull();
  });

  it('lists each bought product once, newest purchase first', () => {
    const base = { number: '1', status: 'paid', total: 0, shipping: 0, tax: 0 };
    const products = purchasedProducts([
      {
        ...base,
        id: 'b',
        date: '2026-02-01',
        lines: [{ name: 'Panel', qty: 1, productId: 'p' }],
      },
      {
        ...base,
        id: 'a',
        date: '2026-01-01',
        lines: [
          { name: 'Panel', qty: 2, productId: 'p' },
          { name: 'Removed product', qty: 1 },
        ],
      },
    ]);
    expect(products).toEqual([{ id: 'p', name: 'Panel', date: '2026-02-01' }]);
  });
});

describe('content pages', () => {
  it('ships text for every page', () => {
    for (const page of Object.values(CONTENT_PAGES)) {
      expect(page.title).toBeTruthy();
      expect(page.blocks.length).toBeGreaterThan(5);
    }
    expect(contentPage('constructor')).toBeNull();
  });

  it('links the help hub only to content pages that exist', () => {
    const native = ['faq', 'contact', 'events'];
    const slugs = INFO_GROUPS.flatMap((group) => group.pages)
      .map((page) => String(page.href))
      .filter((href) => href.startsWith('/info/'))
      .map((href) => href.slice('/info/'.length))
      .filter((slug) => !native.includes(slug));
    expect(slugs.length).toBeGreaterThan(0);
    for (const slug of slugs) expect(contentPage(slug)).not.toBeNull();
  });
});
