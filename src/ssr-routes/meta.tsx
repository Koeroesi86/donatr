import React from "react";
import SsrSitemap from "../components/ssr-sitemap";
import type createApiClient from "../utils/createApiClient";
import routes from "../utils/routes";
import {any, respond, xml} from "./routes";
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
  }, undefined, 2))),
  any('/sitemap.xml', async ({ page }) => {
    const [organisations, locations] = await Promise.all([
      apiClient.all<'organisations'>('organisations'),
      apiClient.all<'locations'>('locations'),
    ]);
    const paths = [
      ...routes.flatMap((r) => r.path && r.path !== '*' && !['/edit', '/style-guide'].includes(r.path) ? [r.path] : []),
      ...organisations.map((organisation) => `/organisations/${organisation.id}`),
      ...locations.map((location) => `/locations/${location.id}`),
    ];
    return xml(<SsrSitemap publicUrl={page.publicUrl} paths={paths} />);
  }),
];

export default metaRoutes;
