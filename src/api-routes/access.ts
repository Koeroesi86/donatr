import {randomUUID} from "node:crypto";
import type {Provider} from "../types";
import {hasAccess} from "../utils";
import * as token from "../utils/token";
import {createResponse} from "../utils/responses";
import type { Context} from "./routes";
import {allowIf, any, del, ensureId, group, guard, post, put} from "./routes";

export const accessRoutes = (provider: Provider) => {
  const canManage = allowIf((access) => hasAccess({ accesses: true }, access));

  const list = async ({ event }: Context) => {
    const { result } = await provider.getAccesses({ code: event.queryStringParameters.code });
    return createResponse(200, result);
  };
  const show = async ({ params }: Context) => {
    const { result } = await provider.getAccess(params.id);
    return result ? createResponse(200, result) : undefined;
  };

  return group('/access', guard(canManage,
    post('/', async (context) => {
      await provider.setAccess({ ...JSON.parse(context.body), id: randomUUID() });
      return list(context);
    }),
    any('/', list),
    put('/:id', async (context) => {
      const content = JSON.parse(context.body);
      ensureId(context.params.id, content);
      await provider.setAccess(content);
      return show(context);
    }),
    del('/:id', async ({ params }) => {
      await provider.removeAccess(params.id);
      return createResponse(200, '');
    }),
    any('/:id', show),
    // unknown paths below /access are refused before they are reported missing
    any('{/*}?', async () => undefined),
  ));
};

export const resolveAccessRoutes = (provider: Provider) => any('/resolve-access/:code', async ({ params }) => {
  const { result: [access] } = await provider.getAccesses({ code: decodeURIComponent(params.code) });
  if (!access) {return undefined;}
  return createResponse(200, access, { 'x-access-token': await token.serialize(access) });
});
