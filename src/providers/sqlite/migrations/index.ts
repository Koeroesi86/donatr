import {Migration} from "kysely/migration";
import initial from "./001-initial";

// Listed explicitly so they are part of the bundle. Never change a released migration, add a new one.
const migrations: Record<string, Migration> = {
  '001-initial': initial,
};

export default migrations;
