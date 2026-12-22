import type { PayloadAction} from "@reduxjs/toolkit";
import {createSlice} from "@reduxjs/toolkit";
import type {Organisation} from "../types";

interface OrganisationCollection {
  [id: string]: Organisation;
}

const initialState: OrganisationCollection = {};

const organisationsReducer = createSlice({
  name: 'organisations',
  initialState,
  reducers: {
    setOrganisation: (state, action: PayloadAction<Organisation>) => ({
      ...state,
      [action.payload.id]: action.payload,
    }),
    setOrganisations: (state, action: PayloadAction<Organisation[]>) =>
      action.payload.reduce<OrganisationCollection>(
        (result, current) => ({ ...result, [current.id]: current }),
        {},
      ),
  },
});

export default organisationsReducer;
