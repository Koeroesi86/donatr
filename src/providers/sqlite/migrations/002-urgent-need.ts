import {Kysely} from "kysely";
import {Migration} from "kysely/migration";

const urgentNeed: Migration = {
  up: async (db: Kysely<unknown>) => {
    await db.schema.alterTable('need').addColumn('urgent_until', 'real').execute();
  },
};

export default urgentNeed;
