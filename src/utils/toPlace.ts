import type {Location} from "../types";

/** schema.org Place of a location, with the address and map position when it has them. */
const toPlace = (baseUrl: string, { id, location, name }: Location) => ({
  '@type': 'Place',
  name,
  url: `${baseUrl}/locations/${id}`,
  address: location?.text,
  geo: location && { '@type': 'GeoCoordinates', latitude: location.lat, longitude: location.lng },
});

export default toPlace;
