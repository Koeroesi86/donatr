import {sitemapBuilder} from "react-router-sitemap";
import createApiClient from "../utils/createApiClient";
import routes from "../utils/routes";
import {any, respond} from "./routes";
import {brandColors} from "../utils/brand-theme";

const metaRoutes = (apiClient: ReturnType<typeof createApiClient>) => [
  any('/manifest.json', async ({ page }) => respond('application/json', JSON.stringify({
    $schema: 'https://json.schemastore.org/web-manifest-combined.json',
    short_name: page.title,
    name: page.title,
    start_url: '/',
    display: 'standalone',
    background_color: brandColors.white,
    theme_color: brandColors.teal,
    icons: [
      { src: '/static/images/logo/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/static/images/logo/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/static/images/logo/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2))),
  any('/sitemap.xml', async ({ page }) => {
    const [organisations, locations] = await Promise.all([
      apiClient.all<'organisations'>('organisations'),
      apiClient.all<'locations'>('locations'),
    ]);
    const sitemap = sitemapBuilder(page.publicUrl, [
      ...routes.flatMap((r) => r.path && r.path !== '*' && !['/edit', '/style-guide'].includes(r.path) ? [r.path] : []),
      ...organisations.map((organisation) => `/organisations/${organisation.id}`),
      ...locations.map((location) => `/locations/${location.id}`),
    ]);
    return respond('application/xml', sitemap.toString());
  }),
];

export default metaRoutes;
