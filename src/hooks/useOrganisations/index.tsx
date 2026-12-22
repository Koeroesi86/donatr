import useApiClient from "../useApiClient";
import {useEffect} from "react";
import {sortByNames} from "../../utils";
import {useAppDispatch, useAppSelector} from "../../redux";
import {getOrganisations} from "../../redux/selectors";
import organisationsReducer from "../../redux/organisationsReducer";

const useOrganisations = () => {
  const api = useApiClient<'organisations'>('organisations');
  const organisations = useAppSelector(getOrganisations());
  const dispatch = useAppDispatch();
  
  // the store can hold only the records of the server-rendered page, so it is always refreshed
  useEffect(() => {
    api.all()
      .then((o) => dispatch(organisationsReducer.actions.setOrganisations(o)))
      .catch(console.error);
  }, [api, dispatch]);
  
  return organisations.toSorted(sortByNames);
};

export default useOrganisations;
