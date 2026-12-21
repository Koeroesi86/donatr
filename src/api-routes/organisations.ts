import {randomUUID} from "node:crypto";
import {Provider} from "../types";
import {hasAccess} from "../utils";
import {cacheable, createResponse, found} from "../utils/responses";
import {allowIf, any, del, ensureId, group, guard, post, put, Context} from "./routes";

const organisationRoutes = (provider: Provider) => {
  const canCreate = allowIf((access) => hasAccess({ all: true }, access));
  const canManage = allowIf((access, { params }) => hasAccess({ organisationId: params.id }, access));

  const list = async ({ event }: Context) => cacheable(event, await provider.getOrganisations());
  const show = async ({ event, params }: Context) => found(event, await provider.getOrganisation(params.id));

  return group('/organisations',
    guard(canCreate, post('/', async (context) => {
      await provider.setOrganisation({ ...JSON.parse(context.body), id: randomUUID() });
      return list(context);
    })),
    any('/', list),
    guard(canManage,
      put('/:id', async (context) => {
        const content = JSON.parse(context.body);
        ensureId(context.params.id, content);
        await provider.setOrganisation(content);
        return show(context);
      }),
      del('/:id', async ({ params }) => {
        await provider.removeOrganisation(params.id);
        return createResponse(200, '');
      }),
    ),
    any('/:id', show),
  );
};

export default organisationRoutes;
