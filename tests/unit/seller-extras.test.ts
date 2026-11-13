import { describe, expect, it, vi } from 'vitest';

process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.example.com';

const { createAuthedSender } = await import('@/services/api/authed-sender');
const { createResellerService } = await import('@/services/reseller/reseller-service');
const { normalizeReseller, normalizeResellers } =
  await import('@/services/reseller/reseller-mappers');
const { createBusinessService } = await import('@/services/seller/business-service');
const { createStorefrontService } = await import('@/services/storefront/storefront-service');
const { normalizeProjects, normalizeStore } =
  await import('@/services/storefront/storefront-mappers');
const { AppError } = await import('@/errors/app-error');

function session(token: string | null = 'tok') {
  return {
    read: vi.fn().mockResolvedValue(token ? { accessToken: token, roles: [] } : null),
    write: vi.fn(),
    clear: vi.fn(),
  };
}

function sender(token: string | null = 'tok') {
  const api = { request: vi.fn().mockResolvedValue({ status: 1, data: [] }) };
  const send = createAuthedSender(api as never, session(token) as never);
  return { api, send };
}

const location = { name: 'Main', address: '1 Sun St', city: 'Austin', state: 'TX', zip: '78701' };

describe('authed sender', () => {
  it('sends the access token with the request', async () => {
    const { api, send } = sender();
    await send({ path: '/x' }, 'fallback');
    expect(api.request).toHaveBeenCalledWith({ path: '/x', token: 'tok' });
  });

  it('asks to sign in when there is no session', async () => {
    const { send } = sender(null);
    await expect(send({ path: '/x' }, 'fallback')).rejects.toMatchObject({
      userMessage: 'Please sign in to continue.',
    });
  });

  it('turns a status 0 reply into the server message', async () => {
    const { api, send } = sender();
    api.request.mockResolvedValue({ status: 0, message: 'Nope' });
    await expect(send({ path: '/x' }, 'fallback')).rejects.toMatchObject({ userMessage: 'Nope' });
  });

  it('lets a 401 through so the app can sign the user out', async () => {
    const { api, send } = sender();
    api.request.mockRejectedValue(new AppError('HTTP', 'Unauthorized', { status: 401 }));
    await expect(send({ path: '/x' }, 'fallback')).rejects.toMatchObject({ status: 401 });
  });

  it('shows the first server message for other 4xx errors', async () => {
    const { api, send } = sender();
    api.request.mockRejectedValue(
      new AppError('HTTP', 'Bad', { status: 422, serverMessages: ['Company taken'] }),
    );
    await expect(send({ path: '/x' }, 'fallback')).rejects.toMatchObject({
      userMessage: 'Company taken',
    });
  });
});

describe('reseller mappers', () => {
  it('reads services and drops rows without an id', () => {
    const list = normalizeResellers({
      data: [
        { id: 3, company_name: 'Ship Co', contact_firstname: 'Ann', contact_email: 'a@b.co' },
        { company_name: 'No id' },
      ],
    });
    expect(list).toEqual([
      { id: '3', company: 'Ship Co', contactName: 'Ann', email: 'a@b.co', locations: [] },
    ]);
  });

  it('reads one service with its locations', () => {
    const reseller = normalizeReseller({
      data: {
        id: 9,
        company_name: 'Ship Co',
        locations: [
          { id: 5, name: 'Main', address: '1 Sun St', city: 'Austin', state: 'TX', zip: '78701' },
          {},
        ],
      },
    });
    expect(reseller?.locations).toEqual([{ id: '5', ...location }]);
    expect(normalizeReseller({ data: null })).toBeNull();
  });
});

describe('reseller service', () => {
  it('creates a service with the web field names', async () => {
    const { api, send } = sender();
    await createResellerService(send).create({
      company: ' Ship Co ',
      contactName: 'Ann',
      email: 'a@b.co',
    });
    expect(api.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/client/resellers',
      body: { contact_firstname: 'Ann', contact_email: 'a@b.co', company_name: 'Ship Co' },
      token: 'tok',
    });
  });

  it('refuses an invalid service without calling the API', async () => {
    const { api, send } = sender();
    await expect(
      createResellerService(send).create({ company: '', contactName: '', email: 'x' }),
    ).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('adds a location tied to its service', async () => {
    const { api, send } = sender();
    await createResellerService(send).addLocation('9', location);
    expect(api.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        path: '/client/locations',
        body: expect.objectContaining({ reseller_id: '9', state: 'TX', country: 'US', unit: 0 }),
      }),
    );
  });

  it('rejects a bad ZIP and a bad id', async () => {
    const { api, send } = sender();
    const service = createResellerService(send);
    await expect(service.addLocation('9', { ...location, zip: '12' })).rejects.toBeInstanceOf(
      AppError,
    );
    await expect(service.remove('../x')).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('asks for the locations of one service', async () => {
    const { api, send } = sender();
    api.request.mockResolvedValue({ status: 1, data: { id: 9, locations: [] } });
    const reseller = await createResellerService(send).get('9');
    expect(reseller.id).toBe('9');
    expect(api.request.mock.calls[0][0].path).toBe(
      `/client/resellers/9?with=${encodeURIComponent('["locations"]')}`,
    );
  });
});

describe('business address', () => {
  it('uses the newest saved address', async () => {
    const { api, send } = sender();
    api.request.mockResolvedValue({
      data: [
        { id: 1, address1: 'Old', city: 'A', state: 'tx', zip: '11111' },
        { id: 2, address1: 'New', city: 'B', state: 'tx', zip: '22222' },
      ],
    });
    expect(await createBusinessService(send).getAddress()).toMatchObject({
      id: '2',
      address: 'New',
    });
  });

  it('adds when there is no address yet and updates when there is one', async () => {
    const { api, send } = sender();
    const service = createBusinessService(send);
    const input = { address: '1 Sun St', city: 'Austin', state: 'TX', zip: '78701' };
    await service.saveAddress(undefined, input);
    await service.saveAddress('2', input);
    expect(api.request.mock.calls[0][0]).toMatchObject({
      method: 'POST',
      path: '/client/my-profile/addresses',
      body: { address1: '1 Sun St', country: 'US' },
    });
    expect(api.request.mock.calls[1][0]).toMatchObject({
      method: 'PUT',
      path: '/client/my-profile/addresses/2',
    });
  });

  it('refuses an incomplete address', async () => {
    const { api, send } = sender();
    await expect(
      createBusinessService(send).saveAddress(undefined, {
        address: '',
        city: '',
        state: '',
        zip: '',
      }),
    ).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });
});

describe('storefront mappers', () => {
  it('reads a store with services, coverage and images', () => {
    const store = normalizeStore({
      data: [
        {
          id: 1,
          user_id: 77,
          title: 'Sun Pros',
          about: 'We install.',
          seller_detail_services: [{ name: 'Solar Repair' }],
          seller_detail_coverage_area: [{ name: 'Texas' }],
          profile_images: [{ path: 'img/logo.png' }],
          background_images: [{ path: 'https://cdn.example.com/bg.png' }],
        },
      ],
    });
    expect(store).toMatchObject({
      sellerId: '77',
      title: 'Sun Pros',
      services: ['Solar Repair'],
      coverage: ['Texas'],
      coverUrl: 'https://cdn.example.com/bg.png',
    });
    expect(store?.logoUrl).toMatch(/img\/logo\.png$/);
    expect(normalizeStore({ data: [] })).toBeNull();
  });

  it('reads projects with their photos', () => {
    const [project] = normalizeProjects({
      data: [
        {
          id: 4,
          user_id: 77,
          title: 'Roof',
          service_type: 'Residential Installation',
          location: 'Austin, TX',
          images: [{ path: 'p/1.jpg' }, { path: '' }],
        },
        { title: 'No id' },
      ],
    });
    expect(project).toMatchObject({ id: '4', sellerId: '77', service: 'Residential Installation' });
    expect(project.imageUrls).toHaveLength(1);
  });
});

describe('storefront service', () => {
  const input = {
    title: ' Roof ',
    service: 'Solar Repair',
    category: '',
    location: 'Austin, TX',
    description: '',
  };

  function setup() {
    const api = { request: vi.fn().mockResolvedValue({ data: [] }) };
    const send = createAuthedSender(api as never, session() as never);
    return { api, service: createStorefrontService(api as never, send) };
  }

  it('reads a public store without a token and encodes the query', async () => {
    const { api, service } = setup();
    await service.getStore('77');
    const call = api.request.mock.calls[0][0];
    expect(call.token).toBeUndefined();
    expect(call.path).toContain('/client/store/front/list?where=');
    expect(call.path).toContain(encodeURIComponent('[["user_id",77],["is_enable",1]]'));
  });

  it('rejects an id that is not a number', async () => {
    const { api, service } = setup();
    await expect(service.getStore('77; DROP')).rejects.toBeInstanceOf(AppError);
    await expect(service.getProject('abc')).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('adds, updates and deletes projects with the web field names', async () => {
    const { api, service } = setup();
    await service.addProject(input);
    await service.updateProject('4', input);
    await service.deleteProject('4');
    expect(api.request.mock.calls[0][0]).toMatchObject({
      method: 'POST',
      path: '/client/work/history/create',
      body: { title: 'Roof', service_type: 'Solar Repair', location: 'Austin, TX' },
    });
    expect(api.request.mock.calls[1][0]).toMatchObject({
      path: '/client/work/history/update',
      body: { id: 4 },
    });
    expect(api.request.mock.calls[2][0]).toMatchObject({
      path: '/client/work/history/delete',
      body: { id: 4 },
    });
  });

  it('refuses a project without a title', async () => {
    const { api, service } = setup();
    await expect(service.addProject({ ...input, title: ' ' })).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('shows a readable message when a public read is rejected', async () => {
    const { api, service } = setup();
    api.request.mockRejectedValue(new AppError('HTTP', 'Nope', { status: 404 }));
    await expect(service.getStore('77')).rejects.toMatchObject({
      userMessage: 'This storefront could not be loaded.',
    });
  });
});
