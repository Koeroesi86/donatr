import fetchOk from "./fetchOk";

describe('fetchOk', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  const respond = (status: number) => fetchMock.mockResolvedValue({ status, ok: status >= 200 && status < 300 });

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('passes the request on and resolves with the successful response', async () => {
    respond(200);

    await expect(fetchOk('/api/needs', { method: 'POST' })).resolves.toMatchObject({ status: 200 });
    expect(fetchMock).toHaveBeenCalledWith('/api/needs', { method: 'POST' });
  });

  it.each([401, 404, 500])('rejects a %i response', async (status) => {
    respond(status);

    await expect(fetchOk('/api/needs')).rejects.toThrow(`Request failed with status code ${status}`);
  });

  it('resolves with a failure that is accepted', async () => {
    respond(404);

    await expect(fetchOk('/api/needs/gone', undefined, [404])).resolves.toMatchObject({ status: 404 });
  });
});
