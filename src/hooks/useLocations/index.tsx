import useApiClient from "../useApiClient";
import {useEffect} from "react";
import type {LocationsFilters} from "../../types";
import {sortByNames} from "../../utils";
import {useAppDispatch, useAppSelector} from "../../redux";
import {getLocations} from "../../redux/selectors";
import locationsReducer from "../../redux/locationsReducer";

const useLocations = (filter?: LocationsFilters) => {
  const api = useApiClient<'locations'>('locations');
  const locations = useAppSelector(getLocations());
  const dispatch = useAppDispatch();

  // the store can hold only the records of the server-rendered page, so it is always refreshed
  useEffect(() => {
    api.all()
      .then((l) => dispatch(locationsReducer.actions.setLocations(l)))
      .catch(console.error);
  }, [api, dispatch]);

  return locations
    .filter(l => filter && filter.organisationId ? l.organisationId === filter.organisationId : true)
    .toSorted(sortByNames);
}

export default useLocations;
