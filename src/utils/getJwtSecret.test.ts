import getJwtSecret from "./getJwtSecret";

describe('getJwtSecret', () => {
  const originalEnv = { ...process.env };
  const strongSecret = 'a'.repeat(32);
  let warn: jest.SpyInstance;

  beforeEach(() => {
    delete process.env.JWT_SECRET;
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  it('returns the configured secret', () => {
    process.env.JWT_SECRET = strongSecret;
    process.env.NODE_ENV = 'production';

    expect(getJwtSecret()).toBe(strongSecret);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([undefined, '', 'a'.repeat(31)])('throws in production when the secret is %p', (secret) => {
    Object.assign(process.env, { NODE_ENV: 'production' }, secret === undefined ? {} : { JWT_SECRET: secret });

    expect(() => getJwtSecret()).toThrow('JWT_SECRET must be set');
  });

  it('falls back to a development secret with a warning outside production', () => {
    process.env.NODE_ENV = 'development';

    expect(Buffer.byteLength(getJwtSecret())).toBeGreaterThanOrEqual(32);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('JWT_SECRET'));
  });
});
