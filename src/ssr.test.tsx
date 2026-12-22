import {Readable} from "node:stream";
import type {RequestEvent, ResponseEvent, TranslationsResource} from "./types";

const mockApi = {
  all: jest.fn(),
  one: jest.fn(),
};

jest.mock('./utils/createApiClient', () => () => mockApi);
jest.mock('./utils/createKeepAliveCallback', () => () => jest.fn());
jest.mock('./utils/createScheduleGC', () => () => jest.fn());

// the server bundle replaces the leaflet modules with this shim as well (see webpack.config.mts)
jest.mock('leaflet', () => jest.requireActual('./components/ssr-react-leaflet'));
jest.mock('react-leaflet', () => jest.requireActual('./components/ssr-react-leaflet'));
jest.mock('leaflet-control-geocoder', () => jest.requireActual('./components/ssr-react-leaflet'));

const english: TranslationsResource = { id: 'en', translations: { 'site.tagline': 'Give what is needed', 'page.home': 'Home' } };
const hungarian: TranslationsResource = { id: 'hu', translations: { 'site.tagline': 'Adj, ahol kell', 'page.home': 'Főoldal' } };

const request = (path: string, headers: RequestEvent['headers'] = {}): RequestEvent => ({
  httpMethod: 'GET',
  protocol: 'https',
  path,
  pathFragments: path.split('/').filter(Boolean),
  queryStringParameters: {},
  headers,
  remoteAddress: '127.0.0.1',
  bodyStream: Readable.from([]),
  rootPath: '/',
});

describe('ssr', () => {
  let call: (path: string, headers?: RequestEvent['headers']) => Promise<ResponseEvent>;

  const mockResources = (resources: Record<string, object[]>) =>
    mockApi.all.mockImplementation(async (resource: string) => resources[resource] ?? []);

  beforeEach(async () => {
    jest.resetModules();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    process.env.PUBLIC_URL = 'https://donatr.test/';
    mockApi.all.mockReset();
    mockResources({ translations: [english, hungarian] });
    mockApi.one.mockReset().mockResolvedValue(undefined);

    const { default: worker } = await import('./ssr');
    call = (path, headers) => new Promise((resolve) => worker(request(path, headers), resolve));
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.PUBLIC_URL;
  });

  describe('manifest', () => {
    it('names the app by the brand, whatever the language', async () => {
      const response = await call('/manifest.json', { 'accept-language': 'hu' });
      const manifest = JSON.parse(response.body ?? '{}');

      expect(response.statusCode).toBe(200);
      expect(response.headers?.['content-type']).toContain('application/json');
      expect(manifest).toMatchObject({ name: 'donatr', short_name: 'donatr', start_url: '/' });
    });

    it('carries the brand colour and icons', async () => {
      const response = await call('/manifest.json');
      const manifest = JSON.parse(response.body ?? '{}');

      expect(manifest.theme_color).toBe('#0F766E');
      expect(manifest.icons).toEqual(expect.arrayContaining([
        expect.objectContaining({ src: '/static/images/logo/icon-192.png', sizes: '192x192' }),
        expect.objectContaining({ src: '/static/images/logo/icon-512.png', sizes: '512x512' }),
      ]));
    });
  });

  describe('sitemap', () => {
    it('lists the public routes but not the edit area or the catch-all', async () => {
      const response = await call('/sitemap.xml');

      expect(response.statusCode).toBe(200);
      expect(response.headers?.['content-type']).toContain('application/xml');
      expect(response.body).toContain('<loc>https://donatr.test/organisations</loc>');
      expect(response.body).toContain('<loc>https://donatr.test/needs</loc>');
      expect(response.body).toContain('<loc>https://donatr.test/about</loc>');
      expect(response.body).not.toContain('/edit');
      expect(response.body).not.toContain('/style-guide');
      expect(response.body).not.toContain('*');
    });

    it('lists every organisation and location page', async () => {
      mockResources({ translations: [english], organisations: [{ id: 'org-1' }], locations: [{ id: 'loc-1' }] });

      const response = await call('/sitemap.xml');

      expect(response.body).toContain('<loc>https://donatr.test/organisations/org-1</loc>');
      expect(response.body).toContain('<loc>https://donatr.test/locations/loc-1</loc>');
    });
  });

  describe('language', () => {
    it('picks the language from the cookie first', async () => {
      const response = await call('/', { cookie: 'language=hu', 'accept-language': 'en' });

      expect(response.body).toContain('lang="hu"');
    });

    it('falls back to the accept-language header', async () => {
      const response = await call('/', { 'accept-language': 'hu-HU,hu;q=0.9' });

      expect(response.body).toContain('lang="hu"');
    });

    it('ignores a cookie language that is not available', async () => {
      const response = await call('/', { cookie: 'language=xx', 'accept-language': 'hu' });

      expect(response.body).toContain('lang="hu"');
    });
  });

  describe('pages', () => {
    it('uses the built-in english texts for a language without stored ones', async () => {
      mockResources({ translations: [{ id: 'en', translations: {} }] });

      const response = await call('/');

      expect(response.statusCode).toBe(200);
      expect(response.body).toContain('<title>donatr – Give what is needed, where it is needed.</title>');
    });

    it('renders the main page as a complete html document', async () => {
      const response = await call('/');

      expect(response.statusCode).toBe(200);
      expect(response.headers?.['content-type']).toBe('text/html; charset=utf-8');
      expect(response.body?.startsWith('<!DOCTYPE html>')).toBe(true);
      expect(response.body).toContain('<title>donatr – Give what is needed</title>');
      expect(response.body).toContain('/static/fonts/nunito/index.css');
      expect(response.body).not.toContain('fonts.googleapis.com');
    });

    it('preloads the font files so the text does not swap fonts after the first paint', async () => {
      const response = await call('/');

      expect(response.body).toMatch(/<link rel="preload" as="font" type="font\/woff2" crossorigin="anonymous" href="[^"]*nunito-latin-wght-normal\.woff2"\/>/);
      expect(response.body).toContain('nunito-latin-ext-wght-normal.woff2');
    });

    it('renders known routes with 200 and unknown routes with 404', async () => {
      expect((await call('/needs')).statusCode).toBe(200);
      expect((await call('/contact')).statusCode).toBe(200);
      expect((await call('/style-guide')).statusCode).toBe(200);
      expect((await call('/edit')).statusCode).toBe(200);
      expect((await call('/this-does-not-exist')).statusCode).toBe(404);
    });

    it('renders the about page, in english for texts the language lacks', async () => {
      const response = await call('/about', { 'accept-language': 'hu' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toContain('lang="hu"');
      expect(response.body).toContain('Donations for organisations go directly to them.');
      expect(response.body).toContain('href="https://github.com/sponsors/Koeroesi86"');
      expect(response.body).toContain('href="/about"');
    });

    it('renders an organisation page when the organisation exists', async () => {
      mockApi.one.mockResolvedValue({ id: 'org-1', name: 'Red Cross' });

      const response = await call('/organisations/org-1');

      expect(mockApi.one).toHaveBeenCalledWith('organisations', 'org-1');
      expect(response.statusCode).toBe(200);
      expect(response.body).toContain('Red Cross');
    });

    it('gives an organisation page its own title, description and structured data', async () => {
      mockApi.one.mockResolvedValue({ id: 'org-1', name: 'Red Cross', description: '**Blankets** </script> wanted' });
      mockResources({
        translations: [english],
        locations: [{ id: 'loc-1', name: 'North Branch', location: { lat: 1, lng: 2, text: 'Main street 1' } }],
      });

      const { body = '' } = await call('/organisations/org-1');
      const head = new DOMParser().parseFromString(body, 'text/html').head;
      const structuredData = JSON.parse(head.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}');

      expect(head.querySelector('title')?.textContent).toBe('Red Cross | donatr');
      expect(head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Blankets </script> wanted');
      expect(head.querySelector('meta[property="og:url"]')?.getAttribute('content'))
        .toBe('https://donatr.test/organisations/org-1');
      expect(structuredData).toMatchObject({
        '@type': 'Organization',
        name: 'Red Cross',
        description: 'Blankets </script> wanted',
        location: [{ '@type': 'Place', name: 'North Branch', address: 'Main street 1' }],
      });
    });

    it('describes an organisation without a description by its name', async () => {
      mockApi.one.mockResolvedValue({ id: 'org-1', name: 'Red Cross' });

      const response = await call('/organisations/org-1');

      expect(response.body).toContain('content="Red Cross: locations and needed donations."');
    });

    it('describes a location page by its address and needs', async () => {
      mockApi.one.mockImplementation(async (resource: string) => resource === 'locations'
        ? { id: 'loc-1', organisationId: 'org-1', name: 'North Branch', location: { lat: 1, lng: 2, text: 'Main street 1' } }
        : { id: 'org-1', name: 'Red Cross' });
      mockResources({ translations: [english], needs: [{ id: 'need-1', name: 'Blankets' }] });

      const response = await call('/locations/loc-1');

      expect(response.body).toContain('content="Red Cross, North Branch, Main street 1. Needs: Blankets"');
      expect(response.body).toContain('"@type":"Place"');
    });

    it('renders the organisation and its records into the page and hands them to the client', async () => {
      mockApi.one.mockResolvedValue({ id: 'org-1', name: 'Red Cross', description: 'We collect blankets.' });
      mockResources({
        translations: [english],
        locations: [{ id: 'loc-1', organisationId: 'org-1', name: 'North Branch' }],
        needs: [{ id: 'need-1', locationId: 'loc-1', name: 'Blankets' }, { id: 'need-2', locationId: 'loc-2', name: 'Bread' }],
      });

      const { body = '' } = await call('/organisations/org-1');
      const page = new DOMParser().parseFromString(body, 'text/html');
      const content = page.getElementById('root')?.textContent;
      const inline = Array.from(page.scripts).find((s) => s.textContent?.includes('window.initialState'))?.textContent ?? '';

      expect(content).toContain('We collect blankets.');
      expect(content).toContain('North Branch');
      expect(JSON.parse(inline.split('window.initialState = ')[1])).toMatchObject({
        organisations: { 'org-1': { name: 'Red Cross' } },
        locations: { 'loc-1': { name: 'North Branch' } },
        needs: { 'need-1': { name: 'Blankets' } },
      });
      expect(inline).not.toContain('Bread');
    });

    it('renders the needs of a location into the page', async () => {
      mockApi.one.mockImplementation(async (resource: string) => resource === 'locations'
        ? { id: 'loc-1', organisationId: 'org-1', name: 'North Branch' }
        : { id: 'org-1', name: 'Red Cross' });
      mockResources({ translations: [english], needs: [{ id: 'need-1', locationId: 'loc-1', name: 'Blankets' }] });

      const { body = '' } = await call('/locations/loc-1');
      const content = new DOMParser().parseFromString(body, 'text/html').getElementById('root')?.textContent;

      expect(content).toContain('North Branch');
      expect(content).toContain('Blankets');
    });

    it('renders the organisations list into the page and hands it to the client', async () => {
      mockResources({
        translations: [english],
        organisations: [{ id: 'org-1', name: 'Red Cross' }, { id: 'org-2', name: 'Food Bank' }],
        locations: [{ id: 'loc-1', organisationId: 'org-1', name: 'North Branch' }],
      });

      const response = await call('/organisations');
      const page = new DOMParser().parseFromString(response.body ?? '', 'text/html');
      const root = page.getElementById('root');
      const inline = Array.from(page.scripts).find((s) => s.textContent?.includes('window.initialState'))?.textContent ?? '';

      expect(response.statusCode).toBe(200);
      expect(root?.textContent).toContain('Red Cross');
      expect(root?.textContent).toContain('Food Bank');
      expect(root?.querySelector('[role="progressbar"]')).toBeNull();
      expect(JSON.parse(inline.split('window.initialState = ')[1])).toMatchObject({
        organisations: { 'org-1': { name: 'Red Cross' }, 'org-2': { name: 'Food Bank' } },
        locations: { 'loc-1': { organisationId: 'org-1' } },
      });
    });

    it('answers 404 for an organisation that does not exist', async () => {
      const response = await call('/organisations/missing');

      expect(response.statusCode).toBe(404);
    });

    it('renders a location page together with its organisation', async () => {
      mockApi.one.mockImplementation(async (resource: string) => resource === 'locations'
        ? { id: 'loc-1', organisationId: 'org-1', name: 'North Branch' }
        : { id: 'org-1', name: 'Red Cross' });

      const response = await call('/locations/loc-1');

      expect(mockApi.one).toHaveBeenCalledWith('organisations', 'org-1');
      expect(response.statusCode).toBe(200);
      expect(response.body).toContain('North Branch');
    });
  });

  describe('inline script', () => {
    it('does not let a translation close the script tag', async () => {
      const text = '</script><script>alert(1)</script>';
      mockApi.all.mockResolvedValue([{ id: 'en', translations: { 'site.tagline': 'Help', 'page.home': text } }]);

      const { body = '' } = await call('/');
      const scripts = Array.from(new DOMParser().parseFromString(body, 'text/html').scripts);
      const inline = scripts.find((s) => s.textContent?.includes('window.initialTranslations'))?.textContent ?? '';

      expect(scripts.map((s) => s.textContent)).not.toContain('alert(1)');
      expect(JSON.parse(inline.split('window.initialTranslations = ')[1].split('\n')[0])['page.home']).toBe(text);
    });
  });

  describe('failures', () => {
    it('answers 400 with an empty page when the translations cannot be loaded', async () => {
      mockApi.all.mockRejectedValue(new Error('api down'));

      const response = await call('/');

      expect(response.statusCode).toBe(400);
      expect(response.body?.startsWith('<!DOCTYPE html>')).toBe(true);
    });

    it('answers 400 when no translation matches', async () => {
      mockApi.all.mockResolvedValue([]);

      expect((await call('/')).statusCode).toBe(400);
    });
  });
});
