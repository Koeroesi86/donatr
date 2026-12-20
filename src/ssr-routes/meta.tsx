import {sitemapBuilder} from "react-router-sitemap";
import createApiClient from "../utils/createApiClient";
import routes from "../utils/routes";
import {any, respond} from "./routes";

const metaRoutes = (apiClient: ReturnType<typeof createApiClient>) => [
  any('/manifest.json', async ({ page }) => respond('application/json', JSON.stringify({
    $schema: 'https://json.schemastore.org/web-manifest-combined.json',
    short_name: page.title,
    name: page.title,
    start_url: '/',
    display: 'standalone',
    background_color: "#fff",
  }, null, 2))),
  any('/sitemap.xml', async ({ page }) => {
    const [organisations, locations] = await Promise.all([
      apiClient.all<'organisations'>('organisations'),
      apiClient.all<'locations'>('locations'),
    ]);
    const sitemap = sitemapBuilder(page.publicUrl, [
      ...routes.flatMap((r) => r.path && r.path !== '*' && r.path !== '/edit' ? [r.path] : []),
      ...organisations.map((organisation) => `/organisations/${organisation.id}`),
      ...locations.map((location) => `/locations/${location.id}`),
    ]);
    return respond('application/xml', sitemap.toString());
  }),
];

export default metaRoutes;
