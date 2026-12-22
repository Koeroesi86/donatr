import type {PropsWithChildren} from "react";
import React from "react";
import {renderHook} from "@testing-library/react";
import {IntlProvider} from "react-intl";
import useApiClient from "./index";
import ApiTokenProvider from "../../components/api-token-provider";

const wrapper = ({ children }: PropsWithChildren) => (
  <IntlProvider locale="hu-HU" onError={() => undefined}>
    <ApiTokenProvider initialToken="my-token">{children}</ApiTokenProvider>
  </IntlProvider>
);

const headers = { 'x-access-token': 'my-token', 'x-target-locale': 'hu' };
const jsonHeaders = { ...headers, 'content-type': 'application/json' };

describe('useApiClient', () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  const respond = (status: number, body: string) =>
    fetchMock.mockResolvedValue({ status, ok: status >= 200 && status < 300, text: async () => body });

  beforeEach(() => {
    fetchMock.mockReset();
    respond(200, '"response"');
    global.fetch = fetchMock;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('maps the methods to the rest endpoints with the access token and the target language', async () => {
    const { result } = renderHook(() => useApiClient<'locations'>('locations'), { wrapper });
    const location = { id: 'loc-1', organisationId: 'org-1', name: 'North' };
    const added = { organisationId: 'org-1', name: 'North' };

    await expect(result.current.all({ organisationId: 'org-1' })).resolves.toBe('response');
    await result.current.one('loc-1');
    await result.current.create(added);
    await result.current.update(location);
    await result.current.remove(location);

    expect(fetchMock.mock.calls).toEqual([
      ['/api/locations/?organisationId=org-1', { method: 'GET', headers }],
      ['/api/locations/loc-1', { method: 'GET', headers }],
      ['/api/locations/', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(added) }],
      ['/api/locations/loc-1', { method: 'PUT', headers: jsonHeaders, body: JSON.stringify(location) }],
      ['/api/locations/loc-1', { method: 'DELETE', headers }],
    ]);
  });

  it('resolves to nothing for an empty response', async () => {
    respond(200, '');
    const { result } = renderHook(() => useApiClient<'needs'>('needs'), { wrapper });

    await expect(result.current.one('n1')).resolves.toBeUndefined();
  });

  it('rejects a failed request', async () => {
    respond(401, '{"message":"Nope."}');
    const { result } = renderHook(() => useApiClient<'needs'>('needs'), { wrapper });

    await expect(result.current.all()).rejects.toThrow('401');
  });

  it('keeps the same client between renders', () => {
    const { result, rerender } = renderHook(() => useApiClient<'needs'>('needs'), { wrapper });
    const first = result.current;
    rerender();

    expect(result.current).toBe(first);
  });
});
