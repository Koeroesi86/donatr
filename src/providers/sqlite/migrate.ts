import type {Kysely} from "kysely";
import {Migrator} from "kysely/migration";
import migrations from "./migrations";

const migrate = async <T>(db: Kysely<T>): Promise<void> => {
  const migrator = new Migrator({ db, provider: { getMigrations: async () => migrations } });
  const { error } = await migrator.migrateToLatest();

  if (error) {throw error;}
};

export default migrate;
