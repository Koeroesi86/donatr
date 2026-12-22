/**
 * @jest-environment node
 */
import path from 'node:path';
import createConfig from './webpack.config.mts';

describe('webpack config', () => {
  const originalPublicUrl = process.env.PUBLIC_URL;

  beforeEach(() => {
    delete process.env.PUBLIC_URL;
  });

  afterAll(() => {
    if (originalPublicUrl === undefined) {
      delete process.env.PUBLIC_URL;
    } else {
      process.env.PUBLIC_URL = originalPublicUrl;
    }
  });

  it('builds the client first and the server after it', () => {
    const [client, server] = createConfig(undefined);

    expect(client.name).toBe('client');
    expect(server.name).toBe('server');
    expect(server.dependencies).toEqual(['client']);
    expect(client.target).toBe('web');
    expect(server.target).toBe('node');
  });

  it('builds for production and the public site by default', () => {
    const [client, server] = createConfig(undefined);

    expect(client.mode).toBe('production');
    expect(client.output?.publicPath).toBe('https://donatr.eu/');
    expect(server.devtool).toBe(false);
  });

  it('builds for development and localhost', () => {
    const [client, server] = createConfig(undefined, { mode: 'development' });

    expect(client.mode).toBe('development');
    expect(client.output?.publicPath).toBe('http://localhost:3000/');
    expect(server.devtool).toBe('source-map');
  });

  it('takes the public url from the environment', () => {
    process.env.PUBLIC_URL = 'https://example.org/';

    expect(createConfig(undefined)[0].output?.publicPath).toBe('https://example.org/');
  });

  it('bundles the api and the server rendering on the server', () => {
    const [, server] = createConfig(undefined);

    expect(server.entry).toEqual({ 'api/index': './src/api.ts', 'index': './src/ssr.tsx' });
    expect(server.output?.path).toBe(path.resolve('./build/public'));
  });
});
