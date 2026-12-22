import {randomUUID} from "node:crypto";
import type {Access} from "../types";
import * as token from "../utils/token";
import type { Matched, RouteContext} from "../utils/router";
import {createRoutes} from "../utils/router";
import {createResponse, unauthorized} from "../utils/responses";

interface ApiContext extends RouteContext {
  // the body arrives as a stream that can only be read once
  body: string;
}

export type Context = Matched<ApiContext>;

export const {post, put, del, any, group, guard} = createRoutes<ApiContext>();

const readAccess = ({ event }: ApiContext): Promise<Access> => token.deserialize(event.headers['x-access-token']);

// turns a yes or no about the access of the request into a guard check
// a missing, malformed, expired or forged token is the same as no access: the reason is not told
export const allowIf = (isAllowed: (access: Access, context: Context) => boolean | Promise<boolean>) =>
  async (context: Context) => {
    const access = await readAccess(context).catch(() => undefined);
    return access && await isAllowed(access, context) ? undefined : unauthorized();
  };

export const ensureId = (id: string, resource: { id: string }) => {
  if (id !== resource.id) {
    throw new Error('Invalid ID');
  }
};

type Guard = Parameters<typeof guard>[0];
type Handle = Parameters<typeof post>[1];

interface ResourceRoutes<T extends { id: string }> {
  path: string;
  canCreate: Guard;
  canManage: Guard;
  list: Handle;
  show: Handle;
  save: (resource: T) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
}

// the create, list, update, delete and show routes that every resource shares
export const resourceRoutes = <T extends { id: string }>(
  { path, canCreate, canManage, list, show, save, remove }: ResourceRoutes<T>,
) => group(path,
  guard(canCreate, post('/', async (context) => {
    await save({ ...JSON.parse(context.body), id: randomUUID() });
    return list(context);
  })),
  any('/', list),
  guard(canManage,
    put('/:id', async (context) => {
      const content = JSON.parse(context.body);
      ensureId(context.params.id, content);
      await save(content);
      return show(context);
    }),
    del('/:id', async ({ params }) => {
      await remove(params.id);
      return createResponse(200, '');
    }),
  ),
  any('/:id', show),
);
