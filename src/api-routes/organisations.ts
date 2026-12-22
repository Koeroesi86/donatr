import type {OrganisationResource, Provider} from "../types";
import {hasAccess} from "../utils";
import {cacheable, found} from "../utils/responses";
import type { Context} from "./routes";
import {allowIf, resourceRoutes} from "./routes";

const organisationRoutes = (provider: Provider) => {
  const canCreate = allowIf((access) => hasAccess({ all: true }, access));
  const canManage = allowIf((access, { params }) => hasAccess({ organisationId: params.id }, access));

  const list = async ({ event }: Context) => cacheable(event, await provider.getOrganisations());
  const show = async ({ event, params }: Context) => found(event, await provider.getOrganisation(params.id));

  return resourceRoutes<OrganisationResource>({
    path: '/organisations', canCreate, canManage, list, show,
    save: (resource) => provider.setOrganisation(resource), remove: (id) => provider.removeOrganisation(id)
  });
};

export default organisationRoutes;
