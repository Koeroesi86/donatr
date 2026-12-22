import type {Worker} from "./types";
import createScheduleGC from "./utils/createScheduleGC";
import createKeepAliveCallback from "./utils/createKeepAliveCallback";
import createProvider from "./utils/createProvider";
import readBody from "./utils/readBody";
import {createRouter} from "./utils/router";
import {createResponse, notFound} from "./utils/responses";
import {accessRoutes, resolveAccessRoutes} from "./api-routes/access";
import locationRoutes from "./api-routes/locations";
import needRoutes from "./api-routes/needs";
import organisationRoutes from "./api-routes/organisations";
import translationRoutes from "./api-routes/translations";

const keepAliveCallback = createKeepAliveCallback(30 * 60 * 1000);

const scheduleGC = createScheduleGC(30 * 1000);

const provider = createProvider('sqlite');

const router = createRouter(
  organisationRoutes(provider),
  locationRoutes(provider),
  needRoutes(provider),
  translationRoutes(provider),
  accessRoutes(provider),
  resolveAccessRoutes(provider),
);

const worker: Worker = async (event, callback) => {
  keepAliveCallback();

  try {
    const body = await readBody(event);
    // the first fragment is where the api is mounted
    const pathname = `/${event.pathFragments.slice(1).join('/')}`;

    callback(await router(pathname, { event, body }) ?? notFound(event));
  } catch (e) {
    console.error(e);
    callback(createResponse(e.statusCode || 400, { message: e.message }));
  } finally {
    scheduleGC();
  }
};

export default worker;
