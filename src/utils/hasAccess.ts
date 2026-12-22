import type {Access} from "../types";

interface HasAccessParam {
  organisationId?: string;
  locationId?: string;
  translations?: boolean;
  accesses?: boolean;
  all?: boolean;
}

const includes = (ids: string[], id?: string): boolean => !!id && ids.includes(id);

const hasAccess = (condition: HasAccessParam, access: Access): boolean => {
  if (condition.translations && access.translations) {
    return true;
  }

  // full access covers anything that is asked for
  if ("all" in access && access.all) {
    return Boolean(condition.all || condition.accesses || condition.organisationId || condition.locationId);
  }

  if ("organisationIds" in access && includes(access.organisationIds, condition.organisationId)) {
    return true;
  }

  return "locationIds" in access && includes(access.locationIds, condition.locationId);
}

export default hasAccess;
