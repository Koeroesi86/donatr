import React from "react";
import type createApiClient from "../utils/createApiClient";
import SsrPage from "../components/ssr-page";
import SsrLocationPage from "../components/ssr-location-page";
import {any, group, html} from "./routes";

const locationRoutes = (apiClient: ReturnType<typeof createApiClient>) => group('/locations',
  any('/', async ({ page }) => html(<SsrPage {...page} />)),
  any('/:locationId', async ({ page, params }) => {
    const location = await apiClient.one<'locations'>('locations', params.locationId);
    if (!location) {return undefined;}

    const [organisation, needs] = await Promise.all([
      apiClient.one<'organisations'>('organisations', location.organisationId),
      apiClient.all<'needs'>('needs', { locationId: location.id }),
    ]);
    if (!organisation) {return undefined;}

    return html(<SsrLocationPage {...page} organisation={organisation} location={location} needs={needs} />);
  }),
);

export default locationRoutes;
