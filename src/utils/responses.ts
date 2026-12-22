import type {ProviderResult, RequestEvent, ResponseEvent} from "../types";
import createEtag from "./createEtag";
import {securityHeaders} from "./security-headers";

const getResponseHeaders = (headers: ResponseEvent["headers"] = {}) => ({
  ...securityHeaders,
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, PUT, GET, DELETE, OPTIONS',
  ...headers,
});

export const createResponse = (statusCode: number, data: unknown, headers: ResponseEvent["headers"] = {}): ResponseEvent => {
  return ({
    statusCode,
    headers: getResponseHeaders(headers),
    body: typeof data === 'string' ? data : JSON.stringify(data, undefined, 2),
    isBase64Encoded: false,
  });
};

// an ETag, when sent, decides alone: the modification date can stay the same while the content changes
const isNotModified = (currentEtag: string, ifModifiedSince: Date, lastEtag?: string, lastModified?: string) => {
  if (lastEtag) {return lastEtag === currentEtag;}

  if (!lastModified) {return false;}

  return ifModifiedSince.toUTCString() === new Date(lastModified).toUTCString();
};

const createCacheableResponse = (
  event: RequestEvent,
  statusCode: number,
  data: unknown,
  ifModifiedSince: Date,
): ResponseEvent => {
  const body = [201, 304].includes(statusCode) ? '' : JSON.stringify(data, undefined, 2);
  const byteLength = Buffer.byteLength(body, 'utf8');

  const currentEtag = createEtag(body, byteLength);
  const actualStatusCode = 200 === statusCode
    && isNotModified(currentEtag, ifModifiedSince, event.headers['if-none-match'], event.headers['if-modified-since'])
    ? 304
    : statusCode;
  const actualBody = actualStatusCode === 304 ? '' : body;

  return createResponse(actualStatusCode, actualBody, {
    'Cache-Control': 'public, max-age=0',
    'Content-Length': byteLength.toString(),
    'ETag': currentEtag,
    'Last-Modified': ifModifiedSince.toUTCString(),
    'Vary': 'x-target-locale',
  });
};

export const cacheable = (event: RequestEvent, { result, modified }: ProviderResult<unknown>): ResponseEvent =>
  createCacheableResponse(event, 200, result, new Date(modified));

// undefined for a missing resource, so the router goes on to report it as not found
export const found = (event: RequestEvent, resource: ProviderResult<unknown>): ResponseEvent | undefined =>
  resource.result ? cacheable(event, resource) : undefined;

export const notFound = (event: RequestEvent): ResponseEvent =>
  createCacheableResponse(event, 404, { message: 'no endpoint like this.' }, new Date());

export const unauthorized = (): ResponseEvent => createResponse(401, { message: "Nope." });
