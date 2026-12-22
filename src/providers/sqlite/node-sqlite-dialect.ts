import {DatabaseSync} from "node:sqlite";
import type {SqliteDatabase} from "kysely";
import { SqliteDialect} from "kysely";
import {z} from "zod";

const parameterSchema = z.array(z.union([z.string(), z.number(), z.bigint(), z.null(), z.instanceof(Uint8Array)]));

// Kysely expects the better-sqlite3 API, this maps node:sqlite onto it
const toKyselyDatabase = (database: DatabaseSync): SqliteDatabase => ({
  close: () => database.close(),
  get inTransaction() {
    return database.isTransaction;
  },
  prepare: (sql) => {
    const statement = database.prepare(sql);

    return {
      reader: statement.columns().length > 0,
      all: (parameters) => statement.all(...parameterSchema.parse(parameters)),
      run: (parameters) => statement.run(...parameterSchema.parse(parameters)),
      iterate: (parameters) => statement.iterate(...parameterSchema.parse(parameters)),
    };
  },
});

const createNodeSqliteDialect = (file: string, { wal }: { wal: boolean }) => new SqliteDialect({
  database: async () => {
    const database = new DatabaseSync(file, { enableForeignKeyConstraints: true, timeout: 5000 });

    if (wal) {database.exec('PRAGMA journal_mode = WAL');}

    return toKyselyDatabase(database);
  },
});

export default createNodeSqliteDialect;
