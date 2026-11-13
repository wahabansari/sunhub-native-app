import { describe, expect, it } from 'vitest';

import { ConfigError, parseEnv } from '@/config/env-schema';

const base = { apiBaseUrl: 'https://api.qas.sunhub.com' };

describe('app environment', () => {
  it('accepts qas, the test environment of the web app', () => {
    const config = parseEnv({ ...base, appEnv: 'qas' });
    expect(config.appEnv).toBe('qas');
    expect(config.isProduction).toBe(false);
  });

  it('rejects an unknown environment', () => {
    expect(() => parseEnv({ ...base, appEnv: 'preprod' })).toThrow(ConfigError);
  });
});

describe('website and blog addresses', () => {
  it('defaults to the production website and its blog', () => {
    const config = parseEnv(base);
    expect(config.domainUrl).toBe('https://www.sunhub.com');
    expect(config.blogUrl).toBe('https://www.sunhub.com/blog');
  });

  it('drops trailing slashes so paths can be appended', () => {
    const config = parseEnv({
      ...base,
      domainUrl: 'https://qas.sunhub.com/',
      blogUrl: 'https://qas.sunhub.com/blog/',
    });
    expect(config.domainUrl).toBe('https://qas.sunhub.com');
    expect(config.blogUrl).toBe('https://qas.sunhub.com/blog');
  });

  it('derives the blog from the website when no blog address is given', () => {
    expect(parseEnv({ ...base, domainUrl: 'https://qas.sunhub.com/' }).blogUrl).toBe(
      'https://qas.sunhub.com/blog',
    );
  });

  it('only accepts https addresses', () => {
    expect(() => parseEnv({ ...base, domainUrl: 'http://qas.sunhub.com' })).toThrow(ConfigError);
    expect(() => parseEnv({ ...base, blogUrl: 'javascript:alert(1)' })).toThrow(ConfigError);
  });
});
