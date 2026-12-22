import {LocationResource, Provider} from "../types";
import {hasAccess} from "../utils";
import {cacheable, found} from "../utils/responses";
import {allowIf, resourceRoutes, Context} from "./routes";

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

  return resourceRoutes<LocationResource>({
    path: '/locations', canCreate, canManage, list, show,
    save: (resource) => provider.setLocation(resource), remove: (id) => provider.removeLocation(id)
  });
};

export default locationRoutes;
