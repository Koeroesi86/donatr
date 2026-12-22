import type {Provider} from "../types";
import {hasAccess} from "../utils";
import {cacheable} from "../utils/responses";
import type { Context} from "./routes";
import {allowIf, any, ensureId, group, guard, put} from "./routes";

const translationRoutes = (provider: Provider) => {
  const canTranslate = allowIf((access) => hasAccess({ translations: true }, access));

  const show = async ({ event, params }: Context) => cacheable(event, await provider.getTranslation(params.id));

  // english is built in, so it is offered even while nothing is stored for it
  const list = async ({ event }: Context) => {
    const { result, modified } = await provider.getTranslations();
    const hasEnglish = result.some(({ id }) => id === 'en');
    return cacheable(event, { result: hasEnglish ? result : [{ id: 'en', translations: {} }, ...result], modified });
  };

  return group('/translations',
    any('/', list),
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
