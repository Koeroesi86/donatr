/**
 * @jest-environment node
 */
import {Readable} from "node:stream";
import {Access, NeedResource, Provider, RequestEvent} from "../types";
import {createRouter} from "../utils/router";
import {serialize} from "../utils/token";
import needRoutes from "./needs";

const location = { id: 'loc-1', organisationId: 'org-1', name: 'North' };
const existing: NeedResource = { id: 'need-1', locationId: 'loc-1', name: 'Bread', urgentUntil: 5000, category: 'food' };

const createProvider = () => ({
  getLocation: jest.fn(async (id: string) => ({ result: id === 'loc-1' ? location : undefined, modified: 0 })),
  getNeed: jest.fn(async (id: string) => ({ result: id === 'need-1' ? existing : undefined, modified: 0 })),
  getNeeds: jest.fn(async () => ({ result: [existing], modified: 0 })),
  setNeed: jest.fn(async () => undefined),
  removeNeed: jest.fn(async () => undefined),
});

const call = async (
  provider: ReturnType<typeof createProvider>,
  httpMethod: RequestEvent['httpMethod'],
  path: string,
  { body, access }: { body?: object; access?: Access } = {},
) => {
  const router = createRouter(needRoutes(provider as unknown as Provider));
  const payload = body === undefined ? '' : JSON.stringify(body);

  return router(path, {
    event: {
      httpMethod,
      protocol: 'http',
      path,
      pathFragments: path.split('/').filter(Boolean),
      queryStringParameters: {},
      headers: access ? { 'x-access-token': await serialize(access) } : {},
      remoteAddress: '127.0.0.1',
      rootPath: '/',
      bodyStream: Readable.from([]),
    },
    body: payload,
  });
};

const orgAccess: Access = { id: 'a', code: 'a', organisationIds: ['org-1'], translations: false };
const locationAccess: Access = { id: 'b', code: 'b', locationIds: ['loc-1'], translations: false };
const otherAccess: Access = { id: 'c', code: 'c', organisationIds: ['org-2'], translations: false };

describe('needRoutes', () => {
  describe('creating', () => {
    it('lets access to the organisation of the location create a need', async () => {
      const provider = createProvider();
      const response = await call(provider, 'POST', '/needs', { body: { locationId: 'loc-1', name: 'Milk' }, access: orgAccess });

      expect(response?.statusCode).toBe(200);
      expect(provider.setNeed).toHaveBeenCalledWith(expect.objectContaining({ locationId: 'loc-1', name: 'Milk', id: expect.any(String) }));
    });

    it('lets access to the location create a need', async () => {
      const provider = createProvider();
      const response = await call(provider, 'POST', '/needs', { body: { locationId: 'loc-1', name: 'Milk' }, access: locationAccess });

      expect(response?.statusCode).toBe(200);
    });

    it('refuses access to another organisation', async () => {
      const provider = createProvider();
      const response = await call(provider, 'POST', '/needs', { body: { locationId: 'loc-1', name: 'Milk' }, access: otherAccess });

      expect(response?.statusCode).toBe(401);
      expect(provider.setNeed).not.toHaveBeenCalled();
    });

    it('refuses a location that does not exist', async () => {
      const provider = createProvider();
      const response = await call(provider, 'POST', '/needs', { body: { locationId: 'nowhere', name: 'Milk' }, access: orgAccess });

      expect(response?.statusCode).toBe(401);
    });

    it('marks a need as urgent', async () => {
      const provider = createProvider();
      await call(provider, 'POST', '/needs', { body: { locationId: 'loc-1', name: 'Milk', urgent: true }, access: orgAccess });

      expect(provider.setNeed).toHaveBeenCalledWith(expect.objectContaining({ urgentUntil: expect.any(Number) }));
    });
  });

  describe('updating', () => {
    const update = (body: object, access: Access = orgAccess) =>
      call(createProvider(), 'PUT', '/needs/need-1', { body: { id: 'need-1', locationId: 'loc-1', name: 'Bread', ...body }, access });

    it('keeps the urgency and the category that are left out', async () => {
      const provider = createProvider();
      await call(provider, 'PUT', '/needs/need-1', { body: { id: 'need-1', locationId: 'loc-1', name: 'Renamed' }, access: orgAccess });

      expect(provider.setNeed).toHaveBeenCalledWith({
        id: 'need-1', locationId: 'loc-1', name: 'Renamed', urgentUntil: 5000, category: 'food',
      });
    });

    it('clears the urgency and the category when they are turned off', async () => {
      const provider = createProvider();
      await call(provider, 'PUT', '/needs/need-1', {
        body: { id: 'need-1', locationId: 'loc-1', name: 'Bread', urgent: false, category: null },
        access: orgAccess,
      });

      expect(provider.setNeed).toHaveBeenCalledWith({
        id: 'need-1', locationId: 'loc-1', name: 'Bread', urgentUntil: undefined, category: undefined,
      });
    });

    it('sets a category', async () => {
      const provider = createProvider();
      await call(provider, 'PUT', '/needs/need-1', {
        body: { id: 'need-1', locationId: 'loc-1', name: 'Bread', category: 'clothing' },
        access: orgAccess,
      });

      expect(provider.setNeed).toHaveBeenCalledWith(expect.objectContaining({ category: 'clothing' }));
    });

    it('lets access to the location manage the need', async () => {
      expect((await update({}, locationAccess))?.statusCode).toBe(200);
    });

    it('refuses access to another organisation', async () => {
      expect((await update({}, otherAccess))?.statusCode).toBe(401);
    });

    it('refuses a request without access', async () => {
      const response = await call(createProvider(), 'PUT', '/needs/need-1', { body: { id: 'need-1' } });

      expect(response?.statusCode).toBe(401);
    });

    it('refuses a need that does not exist', async () => {
      const response = await call(createProvider(), 'PUT', '/needs/missing', { body: { id: 'missing' }, access: orgAccess });

      expect(response?.statusCode).toBe(401);
    });
  });

  describe('removing', () => {
    it('removes the need for who can manage it', async () => {
      const provider = createProvider();
      const response = await call(provider, 'DELETE', '/needs/need-1', { access: orgAccess });

      expect(response?.statusCode).toBe(200);
      expect(provider.removeNeed).toHaveBeenCalledWith('need-1');
    });

    it('keeps the need for who cannot', async () => {
      const provider = createProvider();
      const response = await call(provider, 'DELETE', '/needs/need-1', { access: otherAccess });

      expect(response?.statusCode).toBe(401);
      expect(provider.removeNeed).not.toHaveBeenCalled();
    });
  });
});
