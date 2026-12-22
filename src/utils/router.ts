import type {RequestEvent, ResponseEvent} from "../types";

type Method = RequestEvent['httpMethod'];

export interface RouteContext {
  event: RequestEvent;
}

export type Matched<C> = C & { params: Record<string, string> };

// undefined passes the request on to the next matching route
type Handler<C> = (context: Matched<C>) => Promise<ResponseEvent | undefined>;

interface Route<C> {
  method?: Method;
  path: string;
  handle: Handler<C>;
}

type Routes<C> = (Route<C> | Route<C>[])[];

const joinPaths = (prefix: string, path: string) => `${prefix}${path}`.replace(/\/$/, '') || '/';

// binds the helpers to one context type, so handlers need no annotations
export const createRoutes = <C extends RouteContext>() => {
  const route = (method?: Method) => (path: string, handle: Handler<C>): Route<C> => ({ method, path, handle });

  return {
    get: route('GET'),
    post: route('POST'),
    put: route('PUT'),
    del: route('DELETE'),
    any: route(),
    group: (prefix: string, ...routes: Routes<C>): Route<C>[] =>
      routes.flat().map((r) => ({ ...r, path: joinPaths(prefix, r.path) })),
    // a response from the check is sent instead of the one of the route
    guard: (check: Handler<C>, ...routes: Routes<C>): Route<C>[] =>
      routes.flat().map((r) => ({ ...r, handle: async (context) => await check(context) ?? r.handle(context) })),
  };
};

export const createRouter = <C extends RouteContext>(...routes: Routes<C>) => {
  const compiled = routes.flat().map((r) => ({ ...r, pattern: new URLPattern({ pathname: r.path }) }));

  return async (pathname: string, context: C): Promise<ResponseEvent | undefined> => {
    const matching = compiled.flatMap(({ method, pattern, handle }) => {
      const match = !method || method === context.event.httpMethod ? pattern.exec({ pathname }) : undefined;
      return match ? [{ handle, groups: match.pathname.groups }] : [];
    });

    for (const { handle, groups } of matching) {
      const params = Object.fromEntries(Object.entries(groups).map(([name, value]) => [name, value ?? '']));
      // the first route that answers wins, so the handlers run in order
      // oxlint-disable-next-line no-await-in-loop
      const response = await handle({ ...context, params });
      if (response) {return response;}
    }

    return undefined;
  };
};
