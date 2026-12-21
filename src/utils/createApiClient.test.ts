import createApiClient from "./createApiClient";

describe('createApiClient', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  const respond = (status: number, data: unknown) =>
    fetchMock.mockResolvedValue({ status, ok: status >= 200 && status < 300, json: async () => data });

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it.each(['http://localhost:3000', 'http://localhost:3000/'])('targets the api below the origin %s', async (origin) => {
    respond(200, []);

    await createApiClient(origin).all('needs');

    expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:3000/api/needs');
  });

  it('lists a resource with the filters as query parameters', async () => {
    respond(200, [{ id: 'n1' }]);

    await expect(createApiClient('http://localhost').all('needs', { search: 'bread' })).resolves.toEqual([{ id: 'n1' }]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://localhost/api/needs?search=bread');
  });

  it('resolves a single resource', async () => {
    respond(200, { id: 'org-1' });

    await expect(createApiClient('http://localhost').one('organisations', 'org-1')).resolves.toEqual({ id: 'org-1' });
    expect(fetchMock.mock.calls[0][0]).toBe('http://localhost/api/organisations/org-1');
  });

  it('resolves to undefined for a missing resource', async () => {
    respond(404, { message: 'not found' });

    await expect(createApiClient('http://localhost').one('organisations', 'gone')).resolves.toBeUndefined();
  });

  it('does not accept a missing list', async () => {
    respond(404, { message: 'not found' });

    await expect(createApiClient('http://localhost').all('organisations')).rejects.toThrow('404');
  });

  it('rejects other failures', async () => {
    respond(500, {});

    await expect(createApiClient('http://localhost').one('organisations', 'org-1')).rejects.toThrow('500');
  });
});
