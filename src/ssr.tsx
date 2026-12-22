import React from "react";
import {parseCookie} from "cookie";
import acceptLanguage from "accept-language";
import type {Worker} from "./types";
import SsrPage from "./components/ssr-page";
import SsrMainPage from "./components/ssr-main-page";
import createApiClient from "./utils/createApiClient";
import createKeepAliveCallback from "./utils/createKeepAliveCallback";
import createScheduleGC from "./utils/createScheduleGC";
import ensureMode from "./utils/ensureMode";
import routes from "./utils/routes";
import {brandName} from "./utils/brand-theme";
import {createRouter} from "./utils/router";
import {any, html} from "./ssr-routes/routes";
import metaRoutes from "./ssr-routes/meta";
import organisationRoutes from "./ssr-routes/organisations";
import locationRoutes from "./ssr-routes/locations";

const keepAliveCallback = createKeepAliveCallback(10 * 60 * 1000);

const scheduleGC = createScheduleGC(30 * 1000);

const publicUrl: string = process.env.PUBLIC_URL || '/';

const apiClient = createApiClient(publicUrl);

const definedRoutes = routes.filter(route => route.path && route.path !== '*').map(route => route.path);

const router = createRouter(
  metaRoutes(apiClient),
  any('/', async ({ page }) => html(<SsrMainPage {...page} />)),
  organisationRoutes(apiClient),
  locationRoutes(apiClient),
  any('/needs{/*}?', async ({ page }) => html(<SsrPage {...page} />)),
  any('/edit{/*}?', async ({ page }) => html(<SsrPage {...page} />)),
);

const worker: Worker = async (event, callback): Promise<void> => {
  keepAliveCallback();

  try {
    const cookies = parseCookie(event.headers.cookie || '');
    const locales = await apiClient.all<'translations'>('translations');
    const localeIds = locales.map((l) => l.id);
    acceptLanguage.languages(localeIds);

    const detectedLanguage = cookies.language && localeIds.includes(cookies.language)
      ? cookies.language
      : acceptLanguage.get(event.headers['accept-language']);
    const translation = locales.find((t) => t.id === detectedLanguage);
    if (!translation) {
      throw new Error(`Missing translation for ${detectedLanguage}`);
    }

    const page = {
      publicUrl,
      path: event.path,
      locale: translation.id,
      title: brandName,
      translationMessages: translation.translations,
      initialMode: ensureMode(cookies.mode),
    };
    const response = await router(`/${event.pathFragments.join('/')}`, { event, page });

    callback(response ?? html(<SsrPage {...page} />, definedRoutes.includes(event.path) ? 200 : 404));
  } catch (e) {
    console.error(e.message);
    callback(html(
      <SsrPage
        publicUrl={publicUrl}
        path={event.path}
        locale={'en'}
        title={''}
        translationMessages={{}}
        initialMode={ensureMode()}
      />,
      400,
    ));
  } finally {
    scheduleGC();
  }
};

export default worker;
