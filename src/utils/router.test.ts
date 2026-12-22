/**
 * @jest-environment node
 */
import {Readable} from "node:stream";
import type {RequestEvent} from "../types";
import type { RouteContext} from "./router";
import {createRouter, createRoutes} from "./router";

const {get, post, any, group, guard} = createRoutes<RouteContext>();

const context = (httpMethod: RequestEvent['httpMethod'] = 'GET'): RouteContext => ({
  event: {
    httpMethod,
    protocol: 'http',
    path: '/',
    pathFragments: [],
    queryStringParameters: {},
    headers: {},
    remoteAddress: '127.0.0.1',
    rootPath: '/',
    bodyStream: Readable.from([]),
  },
});

const reply = (body: string) => async () => ({ statusCode: 200, body });

describe('router', () => {
  it('matches on method and path', async () => {
    const router = createRouter(get('/items', reply('list')), post('/items', reply('create')));

    expect((await router('/items', context()))?.body).toBe('list');
    expect((await router('/items', context('POST')))?.body).toBe('create');
    expect(await router('/items', context('DELETE'))).toBeUndefined();
    expect(await router('/items/1', context())).toBeUndefined();
  });

  it('matches every method with any', async () => {
    const router = createRouter(any('/items', reply('any')));

    expect((await router('/items', context('PUT')))?.body).toBe('any');
  });

  it('passes the path parameters on, still encoded', async () => {
    const router = createRouter(get('/items/:id', async ({ params }) => ({ statusCode: 200, body: params.id })));

    expect((await router('/items/a%20b', context()))?.body).toBe('a%20b');
  });

  it('prefixes the paths of nested groups', async () => {
    const router = createRouter(group('/a', group('/b', get('/', reply('b')), get('/c', reply('c')))));

    expect((await router('/a/b', context()))?.body).toBe('b');
    expect((await router('/a/b/c', context()))?.body).toBe('c');
  });

  it('passes on to the next matching route when a handler returns nothing', async () => {
    const router = createRouter(get('/items/:id', async () => undefined), get('/items/new', reply('new')));

    expect((await router('/items/new', context()))?.body).toBe('new');
  });

  it('runs the route only when the guard lets the request through', async () => {
    const handle = jest.fn(reply('secret'));
    const deny = async () => ({ statusCode: 401 });
    const allow = async () => undefined;

    const denied = await createRouter(guard(deny, get('/', handle)))('/', context());

    expect(denied?.statusCode).toBe(401);
    expect(handle).not.toHaveBeenCalled();
    expect((await createRouter(guard(allow, get('/', handle)))('/', context()))?.body).toBe('secret');
  });
});
