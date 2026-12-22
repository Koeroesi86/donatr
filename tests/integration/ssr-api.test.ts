import {Readable} from "node:stream";
import type {ResponseEvent} from "../../src/types";
import {createTempDir, removeDir} from "../../src/test/createTempDir";
import {writeSeed} from "./support/seed";
import {serveWorker} from "./support/serve-worker";

jest.mock('../../src/utils/createKeepAliveCallback', () => () => jest.fn());
jest.mock('../../src/utils/createScheduleGC', () => () => jest.fn());

// the server bundle replaces the leaflet modules with this shim as well (see webpack.config.mts)
jest.mock('leaflet', () => jest.requireActual('../../src/components/ssr-react-leaflet'));
jest.mock('react-leaflet', () => jest.requireActual('../../src/components/ssr-react-leaflet'));
jest.mock('leaflet-control-geocoder', () => jest.requireActual('../../src/components/ssr-react-leaflet'));

// pages rendered by the SSR worker from what the API worker reads out of a real database
describe('server rendering against the API', () => {
  let dir: string;
  let api: Awaited<ReturnType<typeof serveWorker>>;
  let render: (path: string) => Promise<ResponseEvent>;

  beforeAll(async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    dir = createTempDir();
    writeSeed(dir, {
      translation: { en: { id: 'en', translations: { 'site.tagline': 'Give what is needed' } } },
      organisation: { 'org-1': { id: 'org-1', name: 'Red Cross' } },
      location: { 'loc-1': { id: 'loc-1', organisationId: 'org-1', name: 'North Branch' } },
      need: { 'need-1': { id: 'need-1', locationId: 'loc-1', name: 'Blankets' } },
    });
    process.env.DATA_BASE_PATH = dir;

    api = await serveWorker((await import('../../src/api')).default);
    process.env.PUBLIC_URL = api.url;
    const {default: ssr} = await import('../../src/ssr');
    render = (path) => new Promise((resolve) => ssr({
      httpMethod: 'GET',
      protocol: 'http',
      path,
      pathFragments: path.split('/').filter(Boolean),
      queryStringParameters: {},
      headers: {},
      remoteAddress: '127.0.0.1',
      bodyStream: Readable.from([]),
      rootPath: '/',
    }, resolve));
  });

  afterAll(async () => {
    await api.close();
    delete process.env.DATA_BASE_PATH;
    delete process.env.PUBLIC_URL;
    jest.restoreAllMocks();
    removeDir(dir);
  });

  it('renders a location with its organisation and needs', async () => {
    const response = await render('/locations/loc-1');

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('Red Cross');
    expect(response.body).toContain('North Branch');
    expect(response.body).toContain('Blankets');
  });

  it('lists the stored organisations and locations in the sitemap', async () => {
    const response = await render('/sitemap.xml');

    expect(response.body).toContain(`<loc>${api.url}organisations/org-1</loc>`);
    expect(response.body).toContain(`<loc>${api.url}locations/loc-1</loc>`);
  });

  it.each(['/', '/locations/loc-1', '/sitemap.xml', '/manifest.json', '/organisations/missing'])(
    'sends the security headers with %s',
    async (path) => {
      expect((await render(path)).headers).toMatchObject({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Content-Security-Policy': expect.stringContaining("frame-ancestors 'self'"),
      });
    },
  );

  it('answers 404 for an organisation the API does not have', async () => {
    expect((await render('/organisations/missing')).statusCode).toBe(404);
  });
});
