import type {Kysely} from "kysely";
import type {Migration} from "kysely/migration";

const urgentNeed: Migration = {
  up: async (db: Kysely<unknown>) => {
    await db.schema.alterTable('need').addColumn('urgent_until', 'real').execute();
  },
};

export default urgentNeed;
