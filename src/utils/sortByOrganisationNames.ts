import type {LocationResource, OrganisationResource} from "../types";
import toRecordById from "./toRecordById";
import sortByNames from "./sortByNames";

// orders locations by the name of their organisation, then by their own name
const sortByOrganisationNames = (organisations: OrganisationResource[]) => {
  const byId = toRecordById(organisations);

  return (a: LocationResource, b: LocationResource) =>
    (byId[a.organisationId]?.name ?? '').localeCompare(byId[b.organisationId]?.name ?? '') || sortByNames(a, b);
};

export default sortByOrganisationNames;
