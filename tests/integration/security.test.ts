/**
 * @jest-environment node
 */
import jwt from "jsonwebtoken";
import {Readable} from "node:stream";
import type {Access, RequestEvent, ResponseEvent} from "../../src/types";
import {createTempDir, removeDir} from "../../src/test/createTempDir";
import {writeSeed} from "./support/seed";

jest.mock('../../src/utils/createKeepAliveCallback', () => () => jest.fn());
jest.mock('../../src/utils/createScheduleGC', () => () => jest.fn());

const fullAccess: Access = { id: 'a-full', code: 'full-code', all: true, translations: true };
const orgAccess: Access = { id: 'a-org', code: 'org-code', organisationIds: ['org-1'], translations: false };

const seedData = {
  organisation: {
    'org-1': { id: 'org-1', name: 'Red Cross' },
    'org-2': { id: 'org-2', name: 'Food Bank' },
  },
  location: { 'loc-1': { id: 'loc-1', organisationId: 'org-1', name: 'North' } },
  need: { 'need-1': { id: 'need-1', locationId: 'loc-1', name: 'Bread' } },
  access: { 'a-full': fullAccess, 'a-org': orgAccess },
};

type Method = RequestEvent['httpMethod'];

describe('api security', () => {
  let dir: string;
  let call: (method: Method, url: string, options?: { token?: string, body?: unknown, query?: Record<string, string> }) => Promise<ResponseEvent>;
  let tokenFor: (access: Access) => Promise<string>;
  let secret: string;

  const organisationNames = async () => JSON.parse((await call('GET', '/api/organisations')).body ?? '[]')
    .map((o: { name: string }) => o.name);
  const claims = (access: Access) => ({ access });

  beforeEach(async () => {
    jest.resetModules();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    dir = createTempDir();
    writeSeed(dir, seedData);
    process.env.DATA_BASE_PATH = dir;

    const { default: worker } = await import('../../src/api');
    const token = await import('../../src/utils/token');
    secret = (await import('../../src/utils/getJwtSecret')).default();
    tokenFor = token.serialize;
    call = (httpMethod, url, { token: accessToken, body, query = {} } = {}) => new Promise((resolve) => worker({
      httpMethod,
      protocol: 'http',
      path: url,
      pathFragments: url.split('/').filter(Boolean),
      queryStringParameters: query,
      headers: accessToken === undefined ? {} : { 'x-access-token': accessToken },
      remoteAddress: '127.0.0.1',
      bodyStream: Readable.from(body === undefined ? [] : [JSON.stringify(body)]),
      rootPath: '/',
    }, resolve));
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.DATA_BASE_PATH;
    removeDir(dir);
  });

  describe('response headers', () => {
    it.each([
      ['a listing', 'GET', '/api/organisations'],
      ['a missing endpoint', 'GET', '/api/nothing-here'],
      ['an unauthorized request', 'POST', '/api/organisations'],
      ['an access resolved by its code', 'GET', '/api/resolve-access/full-code'],
    ] as const)('sends the security headers with %s', async (_, method, url) => {
      const { headers } = await call(method, url);

      expect(headers).toMatchObject({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Strict-Transport-Security': expect.stringContaining('max-age='),
        'Permissions-Policy': expect.stringContaining('camera=()'),
        'Content-Security-Policy': expect.stringContaining("frame-ancestors 'self'"),
      });
    });

    it('does not tell what runs the api', async () => {
      const { headers } = await call('GET', '/api/organisations');

      expect(Object.keys(headers ?? {}).map((name) => name.toLowerCase())).not.toEqual(
        expect.arrayContaining(['server']),
      );
      expect(Object.keys(headers ?? {}).map((name) => name.toLowerCase())).not.toContain('x-powered-by');
    });
  });

  describe('access tokens', () => {
    const attempt = async (token?: string) => {
      const response = await call('POST', '/api/organisations', { token, body: { name: 'Intruder' } });
      // whatever the answer, nothing may have been stored
      expect(await organisationNames()).not.toContain('Intruder');
      return response;
    };

    it('accepts a token the api issued, as the control for the cases below', async () => {
      const response = await call('POST', '/api/organisations', {
        token: await tokenFor(fullAccess),
        body: { name: 'Intruder' },
      });

      expect(response.statusCode).toBe(200);
      expect(await organisationNames()).toContain('Intruder');
    });

    it.each([
      ['missing', undefined],
      ['empty', ''],
      ['not a token', 'full-code'],
      ['malformed', 'a.b.c'],
    ])('rejects a %s token', async (_, token) => {
      expect((await attempt(token)).statusCode).toBe(401);
    });

    it('rejects a token signed with another secret', async () => {
      const token = jwt.sign(claims(fullAccess), `${secret}-other`, { algorithm: 'HS256' });

      expect((await attempt(token)).statusCode).toBe(401);
    });

    it('rejects an expired token', async () => {
      const token = jwt.sign(claims(fullAccess), secret, { algorithm: 'HS256', expiresIn: -60 });

      expect((await attempt(token)).statusCode).toBe(401);
    });

    it('rejects an unsigned token', async () => {
      const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
      const token = `${part({ alg: 'none', typ: 'JWT' })}.${part(claims(fullAccess))}.`;

      expect((await attempt(token)).statusCode).toBe(401);
    });

    it('rejects a token signed with another algorithm', async () => {
      const token = jwt.sign(claims(fullAccess), secret, { algorithm: 'HS512' });

      expect((await attempt(token)).statusCode).toBe(401);
    });

    it('does not let a token be raised to more access by changing its claims', async () => {
      const [header, , signature] = (await tokenFor(orgAccess)).split('.');
      const payload = Buffer.from(JSON.stringify(claims(fullAccess))).toString('base64url');

      expect((await attempt(`${header}.${payload}.${signature}`)).statusCode).toBe(401);
    });

    it('does not reveal the secret in the answer to a rejected token', async () => {
      const { body } = await attempt(jwt.sign(claims(fullAccess), 'another-secret'));

      expect(body).not.toContain(secret);
      expect(body).not.toMatch(/signature|jwt/i);
    });
  });

  describe('write endpoints', () => {
    const writes: [Method, string, unknown][] = [
      ['POST', '/api/organisations', { name: 'Intruder' }],
      ['PUT', '/api/organisations/org-1', { id: 'org-1', name: 'Intruder' }],
      ['DELETE', '/api/organisations/org-1', undefined],
      ['POST', '/api/locations', { organisationId: 'org-1', name: 'Intruder' }],
      ['PUT', '/api/locations/loc-1', { id: 'loc-1', organisationId: 'org-1', name: 'Intruder' }],
      ['DELETE', '/api/locations/loc-1', undefined],
      ['POST', '/api/needs', { locationId: 'loc-1', name: 'Intruder' }],
      ['PUT', '/api/needs/need-1', { id: 'need-1', locationId: 'loc-1', name: 'Intruder' }],
      ['DELETE', '/api/needs/need-1', undefined],
      ['PUT', '/api/translations/en', { id: 'en', translations: { 'site.tagline': 'Intruder' } }],
      ['GET', '/api/access', undefined],
      ['POST', '/api/access', { code: 'intruder', all: true, translations: true }],
      ['PUT', '/api/access/a-org', { ...fullAccess, id: 'a-org' }],
      ['DELETE', '/api/access/a-full', undefined],
    ];

    it.each(writes)('refuses %s %s without a token', async (method, url, body) => {
      expect((await call(method, url, { body })).statusCode).toBe(401);
    });

    it('leaves the data as it was after all the refused requests', async () => {
      await Promise.all(writes.map(([method, url, body]) => call(method, url, { body })));

      expect((await call('GET', '/api/organisations')).body).toContain('Red Cross');
      expect((await call('GET', '/api/locations/loc-1')).body).toContain('North');
      expect((await call('GET', '/api/needs/need-1')).body).toContain('Bread');
      expect((await call('GET', '/api/translations/en')).body).not.toContain('Intruder');
    });

    it('does not let a restricted access read or change the accesses', async () => {
      const token = await tokenFor(orgAccess);

      expect((await call('GET', '/api/access', { token })).statusCode).toBe(401);
      expect((await call('POST', '/api/access', {
        token,
        body: { code: 'intruder', all: true, translations: true },
      })).statusCode).toBe(401);
      expect((await call('GET', '/api/resolve-access/intruder')).statusCode).toBe(404);
    });
  });

  describe('request bodies', () => {
    it.each([
      ['a name that is not text', { name: 42 }],
      ['no name', {}],
      ['an array', []],
      ['null', null],
    ])('does not store an organisation with %s', async (_, body) => {
      const response = await call('POST', '/api/organisations', { token: await tokenFor(fullAccess), body });

      expect(response.statusCode).toBeGreaterThanOrEqual(400);
      expect(await organisationNames()).toHaveLength(2);
    });

    it('does not store a need with a category that does not exist', async () => {
      const response = await call('POST', '/api/needs', {
        token: await tokenFor(fullAccess),
        body: { locationId: 'loc-1', name: 'Odd', category: 'not-a-category' },
      });

      expect(response.statusCode).toBeGreaterThanOrEqual(400);
      expect((await call('GET', '/api/needs')).body).not.toContain('Odd');
    });

    it('ignores an id chosen by the client when creating', async () => {
      const response = await call('POST', '/api/organisations', {
        token: await tokenFor(fullAccess),
        body: { id: 'org-1', name: 'Hijack' },
      });

      expect(response.statusCode).toBe(200);
      expect(await organisationNames()).toEqual(expect.arrayContaining(['Red Cross', 'Hijack']));
    });
  });

  describe('injection', () => {
    it.each([
      ["' OR '1'='1", 'search'],
      ["'; DROP TABLE organisation; --", 'search'],
      ['%', 'search'],
    ])('treats %j in the %s filter as plain text', async (value, key) => {
      const response = await call('GET', '/api/needs', { query: { [key]: value } });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body ?? '[]')).toEqual([]);
      expect(await organisationNames()).toHaveLength(2);
    });

    it.each([
      "' OR '1'='1",
      "x'; DROP TABLE organisation; --",
      '../../etc/passwd',
      '%2e%2e%2f%2e%2e%2fetc%2fpasswd',
    ])('answers 404 for the id %j', async (id) => {
      const response = await call('GET', `/api/organisations/${encodeURIComponent(id)}`);

      expect(response.statusCode).toBe(404);
      expect(await organisationNames()).toHaveLength(2);
    });

    it('treats a code with quotes as an unknown code', async () => {
      const response = await call('GET', `/api/resolve-access/${encodeURIComponent("' OR 1=1 --")}`);

      expect(response.statusCode).toBe(404);
      expect(response.headers?.['x-access-token']).toBeUndefined();
    });
  });
});
