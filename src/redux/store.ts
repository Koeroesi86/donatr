import type { StateFromReducersMapObject} from "@reduxjs/toolkit";
import {configureStore} from "@reduxjs/toolkit";
import organisationsReducer from "./organisationsReducer";
import locationsReducer from "./locationsReducer";
import needsReducer from "./needsReducer";
import translationsReducer from "./translationsReducer";
import accessesReducer from "./accessesReducer";

const reducer = {
  locations: locationsReducer.reducer,
  organisations: organisationsReducer.reducer,
  needs: needsReducer.reducer,
  translations: translationsReducer.reducer,
  accesses: accessesReducer.reducer,
};

export const createStore = (preloadedState?: Partial<StateFromReducersMapObject<typeof reducer>>) =>
  configureStore({ reducer, preloadedState });

type AppStore = ReturnType<typeof createStore>;

export type AppState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
