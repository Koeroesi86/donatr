/**
 * @jest-environment node
 */
import {Readable} from "node:stream";
import type {RequestEvent} from "../types";
import createEtag from "./createEtag";
import {cacheable} from "./responses";

const eventWith = (headers: RequestEvent['headers'] = {}): RequestEvent => ({
  httpMethod: 'GET',
  protocol: 'http',
  path: '/',
  pathFragments: [],
  queryStringParameters: {},
  headers,
  remoteAddress: '127.0.0.1',
  rootPath: '/',
  bodyStream: Readable.from([]),
});

const modified = new Date('2024-01-02T03:04:05Z').getTime();
const body = JSON.stringify([{ id: 'a' }], undefined, 2);
const etag = createEtag(body, Buffer.byteLength(body, 'utf8'));

describe('cacheable', () => {
  it('answers with the body and its cache headers', () => {
    const response = cacheable(eventWith(), { result: [{ id: 'a' }], modified });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe(body);
    expect(response.headers).toMatchObject({
      'Cache-Control': 'public, max-age=0',
      'Content-Length': Buffer.byteLength(body, 'utf8').toString(),
      'ETag': etag,
    });
  });

  it('answers 304 without a body when the etag matches', () => {
    const response = cacheable(eventWith({ 'if-none-match': etag }), { result: [{ id: 'a' }], modified });

    expect(response.statusCode).toBe(304);
    expect(response.body).toBe('');
  });

  it('lets a different etag decide over a matching modification date', () => {
    const response = cacheable(
      eventWith({ 'if-none-match': '"other"', 'if-modified-since': new Date(modified).toUTCString() }),
      { result: [{ id: 'a' }], modified },
    );

    expect(response.statusCode).toBe(200);
  });

  it('answers 304 when the modification date matches and no etag is sent', () => {
    const response = cacheable(eventWith({ 'if-modified-since': new Date(modified).toUTCString() }), { result: [{ id: 'a' }], modified });

    expect(response.statusCode).toBe(304);
  });

  it('answers 200 when the modification date differs', () => {
    const response = cacheable(eventWith({ 'if-modified-since': new Date(modified - 5000).toUTCString() }), { result: [{ id: 'a' }], modified });

    expect(response.statusCode).toBe(200);
  });
});
