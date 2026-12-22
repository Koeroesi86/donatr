import type {LocationResource, GeoPoint} from "../types";
import getDistanceInKm from "./getDistanceInKm";

// nearest first; locations without coordinates come last, ordered by the fallback like any other tie
const sortByDistance = (position: GeoPoint, fallback: (a: LocationResource, b: LocationResource) => number) => {
  const toDistance = ({ location }: LocationResource) => location ? getDistanceInKm(position, location) : Number.MAX_VALUE;

  return (a: LocationResource, b: LocationResource) => toDistance(a) - toDistance(b) || fallback(a, b);
};

export default sortByDistance;
