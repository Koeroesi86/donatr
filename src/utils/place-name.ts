import type {Location, Organisation} from "../types";

/** "organisation, location" of the place asking for something, as far as it is known */
const placeName = (locationId: string, locations: Location[], organisations: Organisation[]) => {
  const location = locations.find(({ id }) => id === locationId);
  const organisation = organisations.find(({ id }) => id === location?.organisationId);

  return [organisation?.name, location?.name].filter(Boolean).join(', ');
};

export default placeName;
