import type { PayloadAction} from "@reduxjs/toolkit";
import {createSlice} from "@reduxjs/toolkit";
import type {Translation} from "../types";

interface TranslationCollection {
  [id: string]: Translation;
}

const initialState: TranslationCollection = {};

const translationsReducer = createSlice({
  name: 'translations',
  initialState,
  reducers: {
    setLocation: (state, action: PayloadAction<Translation>) => ({
      ...state,
      [action.payload.id]: action.payload,
    }),
    setLocations: (state, action: PayloadAction<Translation[]>) =>
      action.payload.reduce<TranslationCollection>(
        (result, current) => ({ ...result, [current.id]: current }),
        {},
      ),
  },
});

export default translationsReducer;
