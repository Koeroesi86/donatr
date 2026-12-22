import type {GeoPoint} from "../types";

const toRadians = (degrees: number) => degrees * Math.PI / 180;

const earthRadiusInKm = 6371;

// straight line (great circle) distance, using the haversine formula
const getDistanceInKm = (from: GeoPoint, to: GeoPoint) => {
  const haversine = Math.sin(toRadians(to.lat - from.lat) / 2) ** 2
    + Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(toRadians(to.lng - from.lng) / 2) ** 2;

  return 2 * earthRadiusInKm * Math.asin(Math.sqrt(haversine));
};

export default getDistanceInKm;
