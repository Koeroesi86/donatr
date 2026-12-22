import type {Kysely} from "kysely";
import type {Migration} from "kysely/migration";

// the list of categories is checked by the application, so it can change without rebuilding the table
const needCategory: Migration = {
  up: async (db: Kysely<unknown>) => {
    await db.schema.alterTable('need').addColumn('category', 'text').execute();
  },
};

export default needCategory;
