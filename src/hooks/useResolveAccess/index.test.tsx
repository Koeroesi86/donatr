import type {PropsWithChildren} from "react";
import React from "react";
import {act, renderHook} from "@testing-library/react";
import useResolveAccess from "./index";
import {ApiTokenContext} from "../../components/api-token-provider";

describe('useResolveAccess', () => {
  const setToken = jest.fn();
  const originalFetch = global.fetch;
  const fetchMock = jest.fn();
  const respond = (status: number, data: unknown, token?: string) => fetchMock.mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    headers: { get: () => token },
    json: async () => data,
  });
  const wrapper = ({ children }: PropsWithChildren) => (
    <ApiTokenContext.Provider value={{ setToken, getToken: () => '' }}>{children}</ApiTokenContext.Provider>
  );

  beforeEach(() => {
    setToken.mockReset();
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('resolves the access for a code and stores the issued token', async () => {
    const access = { id: 'a1', code: 'my code', all: true };
    respond(200, access, 'issued-token');
    const { result } = renderHook(() => useResolveAccess(), { wrapper });

    await act(async () => {
      await result.current('my code');
    });

    expect(fetchMock.mock.calls[0][0]).toBe('/api/resolve-access/my code');
    expect(setToken).toHaveBeenCalledWith('issued-token');
  });

  it('returns the resolved access', async () => {
    const access = { id: 'a1', code: 'c', all: true };
    respond(200, access, 't');
    const { result } = renderHook(() => useResolveAccess(), { wrapper });

    expect(await result.current('c')).toEqual(access);
  });

  it('does not store a token when the code is unknown', async () => {
    respond(404, {});
    const { result } = renderHook(() => useResolveAccess(), { wrapper });

    await expect(result.current('unknown')).rejects.toThrow('404');
    expect(setToken).not.toHaveBeenCalled();
  });
});
