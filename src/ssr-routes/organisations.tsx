import React from "react";
import type createApiClient from "../utils/createApiClient";
import toRecordById from "../utils/toRecordById";
import SsrPage from "../components/ssr-page";
import SsrOrganisationPage from "../components/ssr-organisation-page";
import {any, group, html} from "./routes";

const organisationRoutes = (apiClient: ReturnType<typeof createApiClient>) => group('/organisations',
  any('/', async ({ page }) => {
    const [organisations, locations] = await Promise.all([
      apiClient.all<'organisations'>('organisations'),
      apiClient.all<'locations'>('locations'),
    ]);
    return html(
      <SsrPage
        {...page}
        initialState={{
          organisations: toRecordById(organisations),
          locations: toRecordById(locations),
        }}
      />
    );
  }),
  any('/:organisationId', async ({ page, params }) => {
    const organisation = await apiClient.one<'organisations'>('organisations', params.organisationId);
    if (!organisation) {return undefined;}

    const [locations, needs] = await Promise.all([
      apiClient.all<'locations'>('locations', { organisationId: organisation.id }),
      apiClient.all<'needs'>('needs'),
    ]);
    const locationIds = new Set(locations.map((location) => location.id));
    return html(
      <SsrOrganisationPage
        {...page}
        organisation={organisation}
        locations={locations}
        needs={needs.filter((need) => locationIds.has(need.locationId))}
      />
    );
  }),
);

export default organisationRoutes;
