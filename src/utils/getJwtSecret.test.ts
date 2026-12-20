import fs from "node:fs";
import getJwtSecret from "./getJwtSecret";

describe('getJwtSecret', () => {
  const originalEnv = { ...process.env };
  const strongSecret = 'a'.repeat(32);
  let warn: jest.SpyInstance;
  const envFile = '/srv/donatr/.env';
  const readFileSync = fs.readFileSync;
  let envContent: string | undefined;

  // the .env file sits next to the data folder
  const writeEnvFile = (secret: string) => {
    envContent = `JWT_SECRET=${secret}\n`;
  };

  beforeEach(() => {
    delete process.env.JWT_SECRET;
    process.env.DATA_BASE_PATH = '/srv/donatr/data';
    envContent = undefined;
    // only the .env file is faked, jest reads sources through the same function
    jest.spyOn(fs, 'existsSync').mockImplementation((file) => file === envFile && envContent !== undefined);
    jest.spyOn(fs, 'readFileSync').mockImplementation((...args) => args[0] === envFile ? envContent ?? '' : readFileSync(...args));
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

  it('reads the secret from the .env file next to the data folder', () => {
    process.env.NODE_ENV = 'production';
    writeEnvFile(strongSecret);

    expect(getJwtSecret()).toBe(strongSecret);
  });

  it('prefers the environment variable over the .env file', () => {
    process.env.JWT_SECRET = strongSecret;
    writeEnvFile('b'.repeat(32));

    expect(getJwtSecret()).toBe(strongSecret);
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
