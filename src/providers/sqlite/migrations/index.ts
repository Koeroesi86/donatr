import type {Migration} from "kysely/migration";
import initial from "./001-initial";
import urgentNeed from "./002-urgent-need";
import needCategory from "./003-need-category";

// Listed explicitly so they are part of the bundle. Never change a released migration, add a new one.
const migrations: Record<string, Migration> = {
  '001-initial': initial,
  '002-urgent-need': urgentNeed,
  '003-need-category': needCategory,
};

export default migrations;
