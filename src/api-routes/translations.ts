import {Provider} from "../types";
import {hasAccess} from "../utils";
import {cacheable} from "../utils/responses";
import {allowIf, any, ensureId, group, guard, put, Context} from "./routes";

const translationRoutes = (provider: Provider) => {
  const canTranslate = allowIf((access) => hasAccess({ translations: true }, access));

  const show = async ({ event, params }: Context) => cacheable(event, await provider.getTranslation(params.id));

  return group('/translations',
    any('/', async ({ event }) => cacheable(event, await provider.getTranslations())),
    guard(canTranslate, put('/:id', async (context) => {
      const content = JSON.parse(context.body);
      ensureId(context.params.id, content);
      await provider.setTranslations(content);
      return show(context);
    })),
    any('/:id', show),
  );
};

export default translationRoutes;
