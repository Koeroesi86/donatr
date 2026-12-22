import type {PathToFilters, PathToType, Resources} from "../types";
import fetchOk from "./fetchOk";
import withQuery from "./withQuery";

const createApiClient = (origin: string) => {
  const baseUrl = `${origin.replace(/\/$/, '')}/api/`;

  return {
    all: <P extends Resources>(resource: Resources, params?: PathToFilters[P]): Promise<PathToType[P][]> =>
      fetchOk(withQuery(`${baseUrl}${resource}`, params)).then((r) => r.json()),
    // resolves to undefined when there is no such resource
    one: <P extends Resources>(resource: Resources, id: string): Promise<PathToType[P] | undefined> =>
      fetchOk(`${baseUrl}${resource}/${id}`, undefined, [404]).then((r) => r.status === 404 ? undefined : r.json()),
  };
};

export default createApiClient;
