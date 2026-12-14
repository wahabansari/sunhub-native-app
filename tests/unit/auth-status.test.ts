import { describe, expect, it } from 'vitest';

import { parseLoginResponse, parseProfileResponse } from '@/services/auth/auth-mappers';
import { isSuccessStatus } from '@/utils/guards';

describe('success status', () => {
  it('accepts true and 1 and nothing else', () => {
    expect(isSuccessStatus(true)).toBe(true);
    expect(isSuccessStatus(1)).toBe(true);
    expect(isSuccessStatus('1')).toBe(true);
    expect(isSuccessStatus(0)).toBe(false);
    expect(isSuccessStatus(false)).toBe(false);
    expect(isSuccessStatus(undefined)).toBe(false);
    expect(isSuccessStatus('yes')).toBe(false);
  });
});

describe('login and profile responses', () => {
  const login = (status: unknown) => ({
    status,
    data: { auth: { access_token: 'tok' }, role: ['customer'] },
  });

  it('reads a successful login whether the server says true or 1', () => {
    expect(parseLoginResponse(login(true))).toEqual({ accessToken: 'tok', roles: ['customer'] });
    expect(parseLoginResponse(login(1))).toEqual({ accessToken: 'tok', roles: ['customer'] });
  });

  it('still rejects a failed login and shows the server message', () => {
    expect(() =>
      parseLoginResponse({ status: 0, code: '400', errors: ['Invalid credentials'] }),
    ).toThrowError(expect.objectContaining({ userMessage: 'Invalid credentials' }));
  });

  it('recognises an unverified account reported inside a 200 reply', () => {
    expect(() =>
      parseLoginResponse({ status: 0, code: '403', errors: ['Please verify your email.'] }),
    ).toThrowError(
      expect.objectContaining({
        code: 'AUTH_UNVERIFIED',
        userMessage: 'Please verify your email.',
      }),
    );
  });

  it('reads a profile whether the server says true or 1', () => {
    const profile = (status: unknown) => ({
      status,
      data: {
        id: 5,
        status: 'active',
        email: 'a@b.co',
        firstname: 'Jo',
        lastname: 'S',
        role: ['seller'],
      },
    });

    for (const status of [true, 1]) {
      expect(parseProfileResponse(profile(status))).toMatchObject({
        id: '5',
        email: 'a@b.co',
        profileStatus: 'active',
        roles: ['seller'],
      });
    }
    expect(() => parseProfileResponse(profile(0))).toThrow();
  });
});
