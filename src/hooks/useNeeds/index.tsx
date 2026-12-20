import useApiClient from "../useApiClient";
import {useEffect} from "react";
import {NeedsFilters} from "../../types";
import {sortByNames} from "../../utils";
import {useAppDispatch, useAppSelector} from "../../redux";
import {getNeeds} from "../../redux/selectors";
import needsReducer from "../../redux/needsReducer";

const useNeeds = (filter?: NeedsFilters) => {
  const api = useApiClient<'needs'>('needs');
  const needs = useAppSelector(getNeeds());
  const dispatch = useAppDispatch();

  // the store can hold only the records of the server-rendered page, so it is always refreshed
  useEffect(() => {
    api.all()
      .then((n) => dispatch(needsReducer.actions.setNeeds(n)))
      .catch(console.error);
  }, [api, dispatch]);

  return needs
    .filter(n => filter && filter.search ? n.name.includes(filter.search) : true)
    .filter(n => filter && filter.locationId ? n.locationId === filter.locationId : true)
    .sort(sortByNames);
}

export default useNeeds;
