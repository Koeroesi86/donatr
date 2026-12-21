import {randomUUID} from "node:crypto";
import {LocationResource, Provider} from "../types";
import {hasAccess} from "../utils";
import {cacheable, createResponse, found} from "../utils/responses";
import {allowIf, any, del, ensureId, group, guard, post, put, Context} from "./routes";

const locationRoutes = (provider: Provider) => {
  const canCreate = allowIf((access, { body }) =>
    hasAccess({ organisationId: (JSON.parse(body) as LocationResource).organisationId }, access));
  const canManage = allowIf(async (access, { params }) => {
    const { result } = await provider.getLocation(params.id);
    return hasAccess({ locationId: params.id }, access) || hasAccess({ organisationId: result?.organisationId }, access);
  });

  const list = async ({ event }: Context) => cacheable(event, await provider.getLocations({
    organisationId: event.queryStringParameters.organisationId,
  }));
  const show = async ({ event, params }: Context) =>
    found(event, await provider.getLocation(params.id, event.headers['x-target-locale']));

  return group('/locations',
    guard(canCreate, post('/', async (context) => {
      await provider.setLocation({ ...JSON.parse(context.body), id: randomUUID() });
      return list(context);
    })),
    any('/', list),
    guard(canManage,
      put('/:id', async (context) => {
        const content = JSON.parse(context.body);
        ensureId(context.params.id, content);
        await provider.setLocation(content);
        return show(context);
      }),
      del('/:id', async ({ params }) => {
        await provider.removeLocation(params.id);
        return createResponse(200, '');
      }),
    ),
    any('/:id', show),
  );
};

export default locationRoutes;
