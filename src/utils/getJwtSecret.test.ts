import fs from "node:fs";
import path from "node:path";
import getJwtSecret from "./getJwtSecret";
import {createTempDir, removeDir} from "../test/createTempDir";

describe('getJwtSecret', () => {
  const originalEnv = { ...process.env };
  const strongSecret = 'a'.repeat(32);
  let warn: jest.SpyInstance;
  let dir: string;

  const writeEnvFile = (secret: string) => fs.writeFileSync(path.join(dir, '.env'), `JWT_SECRET=${secret}\n`);

  beforeEach(() => {
    delete process.env.JWT_SECRET;
    dir = createTempDir();
    process.env.DATA_BASE_PATH = path.join(dir, 'data');
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
    removeDir(dir);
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
