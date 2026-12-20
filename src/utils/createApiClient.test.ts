import axios from "axios";
import createApiClient from "./createApiClient";

jest.mock('axios');

describe('createApiClient', () => {
  const get = jest.fn();
  type Config = { baseURL: string; validateStatus: (status: number) => boolean };
  const createConfig = (): Config => jest.mocked(axios.create).mock.calls[0][0] as Config;
  const oneConfig = () => get.mock.calls[0][1] as Pick<Config, 'validateStatus'>;

  beforeEach(() => {
    get.mockReset();
    jest.mocked(axios.create).mockReset().mockReturnValue({ get } as unknown as ReturnType<typeof axios.create>);
  });

  it.each(['http://localhost:3000', 'http://localhost:3000/'])('targets the api below the origin %s', (origin) => {
    createApiClient(origin);

    expect(createConfig().baseURL).toBe('http://localhost:3000/api/');
  });

  it('treats client and server errors as failures', () => {
    createApiClient('http://localhost');

    expect(createConfig().validateStatus(200)).toBe(true);
    expect(createConfig().validateStatus(304)).toBe(true);
    expect(createConfig().validateStatus(404)).toBe(false);
    expect(createConfig().validateStatus(500)).toBe(false);
  });

  it('lists a resource with the filters as query parameters', async () => {
    get.mockResolvedValue({ status: 200, data: [{ id: 'n1' }] });

    await expect(createApiClient('http://localhost').all('needs', { search: 'bread' })).resolves.toEqual([{ id: 'n1' }]);
    expect(get).toHaveBeenCalledWith('needs', { params: { search: 'bread' } });
  });

  it('resolves a single resource', async () => {
    get.mockResolvedValue({ status: 200, data: { id: 'org-1' } });

    await expect(createApiClient('http://localhost').one('organisations', 'org-1')).resolves.toEqual({ id: 'org-1' });
    expect(get.mock.calls[0][0]).toBe('organisations/org-1');
  });

  it('resolves to undefined for a missing resource', async () => {
    get.mockResolvedValue({ status: 404, data: { message: 'not found' } });

    await expect(createApiClient('http://localhost').one('organisations', 'gone')).resolves.toBeUndefined();
  });

  it('lets a single resource lookup accept 404 but nothing else', async () => {
    get.mockResolvedValue({ status: 200, data: {} });
    await createApiClient('http://localhost').one('organisations', 'org-1');

    expect(oneConfig().validateStatus(404)).toBe(true);
    expect(oneConfig().validateStatus(200)).toBe(true);
    expect(oneConfig().validateStatus(500)).toBe(false);
  });

  it('rejects other failures', async () => {
    get.mockRejectedValue(new Error('Request failed with status code 500'));

    await expect(createApiClient('http://localhost').one('organisations', 'org-1')).rejects.toThrow('500');
  });
});
