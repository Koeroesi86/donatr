import {randomUUID} from "node:crypto";
import {NeedInput, NeedResource, Provider} from "../types";
import {hasAccess} from "../utils";
import {nextUrgencyEnd} from "../utils/urgency";
import {cacheable, createResponse, found} from "../utils/responses";
import {allowIf, any, del, ensureId, group, guard, post, put, Context} from "./routes";

const needRoutes = (provider: Provider) => {
  // needs belong to a location, and through it to an organisation
  const canManageAt = allowIf(async (access, { body }) => {
    const { locationId } = JSON.parse(body) as NeedResource;
    const { result } = await provider.getLocation(locationId);
    return hasAccess({ organisationId: result?.organisationId }, access) || hasAccess({ locationId }, access);
  });
  const canManage = allowIf(async (access, { params }) => {
    const need = await provider.getNeed(params.id);
    const location = await provider.getLocation(need.result?.locationId ?? '');
    return hasAccess({ locationId: need.result?.locationId }, access)
      || hasAccess({ organisationId: location.result?.organisationId }, access);
  });

  const list = async ({ event }: Context) => cacheable(event, await provider.getNeeds({
    search: event.queryStringParameters.search,
    locationId: event.queryStringParameters.locationId,
  }, event.headers['x-target-locale']));
  const show = async ({ event, params }: Context) =>
    found(event, await provider.getNeed(params.id, event.headers['x-target-locale']));

  // what is left out stays as it is, so renaming a need keeps its urgency and category
  const save = async ({ urgent, category, ...need }: NeedInput) => {
    const { result } = await provider.getNeed(need.id);
    const marked = urgent ? nextUrgencyEnd() : undefined;

    await provider.setNeed({
      ...need,
      urgentUntil: urgent === undefined ? result?.urgentUntil : marked,
      category: category === undefined ? result?.category : category ?? undefined,
    });
  };

  return group('/needs',
    guard(canManageAt, post('/', async (context) => {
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
        await provider.removeNeed(params.id);
        return createResponse(200, '');
      }),
    ),
    any('/:id', show),
  );
};

export default needRoutes;
