import {useCallback} from "react";
import useApiToken from "../useApiToken";
import type {Access} from "../../types";
import fetchOk from "../../utils/fetchOk";

const useResolveAccess = () => {
  const {setToken} = useApiToken();
  return useCallback((code: string): Promise<Access> => {
    return fetchOk(`/api/resolve-access/${code}`).then((response) => {
      setToken(response.headers.get('x-access-token') ?? '');
      return response.json();
    });
  }, [setToken]);
};

export default useResolveAccess;
