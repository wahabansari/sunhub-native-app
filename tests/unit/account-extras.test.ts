import { describe, expect, it, vi } from 'vitest';

process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.example.com';

const { createAccountDataService, readQuestions } =
  await import('@/services/account/account-data-service');
const { createTraderService } = await import('@/services/trader/trader-service');
const { AppError } = await import('@/errors/app-error');

function session() {
  return {
    read: vi.fn().mockResolvedValue({ accessToken: 'tok', roles: [] }),
    write: vi.fn(),
    clear: vi.fn(),
  };
}

function accountSetup() {
  const api = { request: vi.fn().mockResolvedValue({ status: 1, data: [] }) };
  const service = createAccountDataService({ api: api as never, session: session() as never });
  return { api, service };
}

describe('security questions', () => {
  it('reads plain strings and objects, and ignores empty rows', () => {
    expect(
      readQuestions(['  First pet? ', '', { question: 'Birth city?' }, { name: 'School?' }, 5]),
    ).toEqual(['First pet?', 'Birth city?', 'School?']);
    expect(readQuestions({ a: 'One?', b: 'Two?' })).toEqual(['One?', 'Two?']);
    expect(readQuestions(null)).toEqual([]);
  });

  it('loads the public list without a token', async () => {
    const { api, service } = accountSetup();
    api.request.mockResolvedValue({ data: ['One?', 'Two?'] });
    expect(await service.listSecurityQuestions()).toEqual(['One?', 'Two?']);
    expect(api.request).toHaveBeenCalledWith({ path: '/client/security-questions' });
  });

  it('reads the chosen questions from the profile', async () => {
    const { api, service } = accountSetup();
    api.request.mockResolvedValue({ data: { security_questions: [{ question: 'One?' }] } });
    expect(await service.getMySecurityQuestions()).toEqual(['One?']);
  });

  it('saves three trimmed answers as the JSON string the API expects', async () => {
    const { api, service } = accountSetup();
    await service.saveSecurityQuestions([
      { question: 'A?', answer: ' a ' },
      { question: 'B?', answer: 'b' },
      { question: 'C?', answer: 'c' },
    ]);
    const call = api.request.mock.calls[0][0];
    expect(call).toMatchObject({ method: 'PUT', path: '/client/my-profile/security-questions' });
    expect(JSON.parse(call.body.security_questions)).toEqual([
      { question: 'A?', answer: 'a' },
      { question: 'B?', answer: 'b' },
      { question: 'C?', answer: 'c' },
    ]);
  });

  it('refuses fewer than three, or any blank answer', async () => {
    const { api, service } = accountSetup();
    await expect(
      service.saveSecurityQuestions([{ question: 'A?', answer: 'a' }]),
    ).rejects.toBeInstanceOf(AppError);
    await expect(
      service.saveSecurityQuestions([
        { question: 'A?', answer: 'a' },
        { question: 'B?', answer: ' ' },
        { question: 'C?', answer: 'c' },
      ]),
    ).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });
});

describe('role upgrade', () => {
  it('asks to make the account both seller and customer', async () => {
    const { api, service } = accountSetup();
    await service.upgradeToBuyerAndSeller('42');
    expect(api.request.mock.calls[0][0]).toMatchObject({
      method: 'POST',
      body: { roles: ['seller', 'customer'], user: '42' },
    });
  });

  it('refuses an id that is not a plain id', async () => {
    const { api, service } = accountSetup();
    await expect(service.upgradeToBuyerAndSeller('../admin')).rejects.toBeInstanceOf(AppError);
    expect(api.request).not.toHaveBeenCalled();
  });
});

describe('chat text alerts', () => {
  function traderSetup() {
    const broker = { request: vi.fn().mockResolvedValue({ success: true }) };
    const service = createTraderService({ broker: broker as never, session: session() as never });
    return { broker, service };
  }

  it('sends only the digits of the mobile number', async () => {
    const { broker, service } = traderSetup();
    await service.saveSmsSettings('abc123', {
      accountId: '7',
      role: 'seller',
      mobile: '+1 (555) 123-4567',
      enabled: true,
    });
    expect(broker.request.mock.calls[0][0]).toMatchObject({
      method: 'POST',
      path: 'offer/sms-settings/abc123',
      body: {
        buyer_id: '7',
        mobile_number: '5551234567',
        notification_enabled: true,
        isSeller: true,
      },
    });
  });

  it('refuses a short number when alerts are on, but allows turning them off', async () => {
    const { broker, service } = traderSetup();
    const base = { accountId: '7', role: 'buyer' as const, mobile: '123' };
    await expect(
      service.saveSmsSettings('abc123', { ...base, enabled: true }),
    ).rejects.toBeInstanceOf(AppError);
    expect(broker.request).not.toHaveBeenCalled();
    await service.saveSmsSettings('abc123', { ...base, enabled: false });
    expect(broker.request).toHaveBeenCalledTimes(1);
  });
});
