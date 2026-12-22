import type { PayloadAction} from "@reduxjs/toolkit";
import {createSlice} from "@reduxjs/toolkit";
import type {Location} from "../types";

interface LocationCollection {
  [id: string]: Location;
}

const initialState: LocationCollection = {};

const locationsReducer = createSlice({
  name: 'locations',
  initialState,
  reducers: {
    setLocation: (state, action: PayloadAction<Location>) => ({
      ...state,
      [action.payload.id]: action.payload,
    }),
    setLocations: (state, action: PayloadAction<Location[]>) =>
      action.payload.reduce<LocationCollection>(
        (result, current) => ({ ...result, [current.id]: current }),
        {},
      ),
  },
});

export default locationsReducer;
