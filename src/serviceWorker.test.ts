/**
 * @jest-environment node
 */

type Listener = (event: object) => void;

describe('serviceWorker', () => {
  const listeners: Record<string, Listener> = {};
  const cache = { addAll: jest.fn(), put: jest.fn(), match: jest.fn() };
  const caches = { open: jest.fn(), keys: jest.fn(), delete: jest.fn() };
  const clients = { claim: jest.fn() };
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;

  const request = (path: string, method = 'GET') => new Request(`https://donatr.eu${path}`, { method });

  const respond = (input: Request): Promise<Response> | undefined => {
    const respondWith = jest.fn();
    listeners.fetch({ request: input, respondWith });
    return respondWith.mock.calls[0]?.[0];
  };

  beforeAll(async () => {
    Object.assign(global, {
      self: { addEventListener: (type: string, listener: Listener) => { listeners[type] = listener; }, clients },
      caches,
      fetch: fetchMock,
    });
    await import('./serviceWorker');
  });

  beforeEach(() => {
    jest.resetAllMocks();
    caches.open.mockResolvedValue(cache);
    cache.put.mockResolvedValue(undefined);
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('prefers the network over a cached copy', async () => {
    cache.match.mockResolvedValue(new Response('old'));
    fetchMock.mockResolvedValue(new Response('new'));

    const response = await respond(request('/static/bundle.js'));

    expect(await response?.text()).toBe('new');
    expect(cache.put).toHaveBeenCalled();
  });

  it('falls back to the cache when the network fails', async () => {
    cache.match.mockResolvedValue(new Response('old'));
    fetchMock.mockRejectedValue(new TypeError('offline'));

    const response = await respond(request('/'));

    expect(await response?.text()).toBe('old');
  });

  it('fails when offline and nothing is cached', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));

    await expect(respond(request('/'))).rejects.toThrow('offline');
  });

  it('does not cache error responses', async () => {
    fetchMock.mockResolvedValue(new Response('broken', { status: 500 }));

    const response = await respond(request('/'));

    expect(response?.status).toBe(500);
    expect(cache.put).not.toHaveBeenCalled();
  });

  it.each([
    ['/api/access', 'GET'],
    ['/api/access/a-1', 'GET'],
    ['/api/resolve-access/code', 'GET'],
    ['/api/needs', 'POST'],
  ])('leaves %s (%s) to the browser', (path, method) => {
    expect(respond(request(path, method))).toBeUndefined();
  });

  it('removes outdated caches on activation', async () => {
    caches.keys.mockResolvedValue(['help-koro-si-v1', 'help-koro-si-v2']);
    const waitUntil = jest.fn();

    listeners.activate({ waitUntil });
    await waitUntil.mock.calls[0][0];

    expect(caches.delete.mock.calls).toEqual([['help-koro-si-v1']]);
    expect(clients.claim).toHaveBeenCalled();
  });
});
