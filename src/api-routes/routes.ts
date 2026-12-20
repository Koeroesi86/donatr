import {Access} from "../types";
import * as token from "../utils/token";
import {createRoutes, Matched, RouteContext} from "../utils/router";
import {unauthorized} from "../utils/responses";

export interface ApiContext extends RouteContext {
  // the body arrives as a stream that can only be read once
  body: string;
}

export type Context = Matched<ApiContext>;

export const {get, post, put, del, any, group, guard} = createRoutes<ApiContext>();

export const readAccess = ({ event }: ApiContext): Promise<Access> => token.deserialize(event.headers['x-access-token']);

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
