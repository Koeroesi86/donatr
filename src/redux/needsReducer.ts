import type { PayloadAction} from "@reduxjs/toolkit";
import {createSlice} from "@reduxjs/toolkit";
import type {Need} from "../types";

interface NeedCollection {
  [id: string]: Need;
}

const initialState: NeedCollection = {};

const needsReducer = createSlice({
  name: 'needs',
  initialState,
  reducers: {
    setNeed: (state, action: PayloadAction<Need>) => ({
      ...state,
      [action.payload.id]: action.payload,
    }),
    setNeeds: (state, action: PayloadAction<Need[]>) =>
      action.payload.reduce<NeedCollection>(
        (result, current) => ({ ...result, [current.id]: current }),
        {},
      ),
  },
});

export default needsReducer;
