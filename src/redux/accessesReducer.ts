import type { PayloadAction} from "@reduxjs/toolkit";
import {createSlice} from "@reduxjs/toolkit";
import type {Access} from "../types";

interface AccessCollection {
  [id: string]: Access;
}

const initialState: AccessCollection = {};

const accessesReducer = createSlice({
  name: 'accesses',
  initialState,
  reducers: {
    setAccess: (state, action: PayloadAction<Access>) => ({
      ...state,
      [action.payload.id]: action.payload,
    }),
    setAccesses: (state, action: PayloadAction<Access[]>) =>
      action.payload.reduce<AccessCollection>(
        (result, current) => ({ ...result, [current.id]: current }),
        {},
      ),
  },
});

export default accessesReducer;
