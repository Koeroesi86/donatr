import {useMemo} from "react";
import type {PathToFilters, PathToResource, PathToType, Resources} from "../../types";
import useApiToken from "../useApiToken";
import {useIntl} from "react-intl";
import fetchOk from "../../utils/fetchOk";
import withQuery from "../../utils/withQuery";

const useApiClient = <P extends Resources>(resource: Resources) => {
  const {getToken} = useApiToken();
  const intl = useIntl();

  return useMemo(() => {
    const url = `/api/${resource}`;
    const headers = {
      'x-access-token': getToken(),
      'x-target-locale': intl.locale.split('-')[0],
    };
    // removals are answered with an empty body
    const request = (path: string, method = 'GET', data?: object) =>
      fetchOk(path, {
        method,
        headers: data ? { ...headers, 'content-type': 'application/json' } : headers,
        body: data && JSON.stringify(data),
      }).then((r) => r.text()).then((text) => text ? JSON.parse(text) : undefined);

    return {
      all: (params?: PathToFilters[P]): Promise<PathToType[P][]> => request(withQuery(`${url}/`, params)),
      one: (id: string): Promise<PathToType[P]> => request(`${url}/${id}`),
      create: (data: Omit<PathToResource[P], 'id'>): Promise<PathToType[P][]> => request(`${url}/`, 'POST', data),
      update: (data: PathToResource[P]): Promise<PathToType[P]> => request(`${url}/${data.id}`, 'PUT', data),
      remove: (data: PathToResource[P]): Promise<void> => request(`${url}/${data.id}`, 'DELETE'),
    };
  }, [getToken, intl.locale, resource]);
};

export default useApiClient;
