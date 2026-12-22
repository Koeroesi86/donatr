import fs from "node:fs";
import path from "node:path";
import {Kysely} from "kysely";
import {z} from "zod";
import importJson from "./import-json";
import migrate from "./migrate";
import createNodeSqliteDialect from "./node-sqlite-dialect";
import type {Database} from "./schema.generated";

export interface DatabaseOptions {
  file: string;
  /** Folder of the former JSON storage, imported when the database file does not exist yet */
  importPath?: string;
}

const connect = async (file: string, { wal }: { wal: boolean }) => {
  const db = new Kysely<Database>({ dialect: createNodeSqliteDialect(file, { wal }) });
  await migrate(db);

  return db;
};

const existsErrorSchema = z.object({ code: z.literal('EEXIST') });

// Unlike renaming, linking never overwrites a database another process created in the meantime
const publish = (source: string, target: string) => {
  try {
    fs.linkSync(source, target);
  } catch (error) {
    if (!existsErrorSchema.safeParse(error).success) {throw error;}
  }
};

// Built under a temporary name, so a failed import leaves no half filled database behind
const createFromJson = async (file: string, importPath: string) => {
  const temporary = `${file}.${process.pid}.importing`;
  fs.rmSync(temporary, { force: true });

  try {
    const db = await connect(temporary, { wal: false });
    const report = await importJson(db, importPath).finally(() => db.destroy());

    fs.writeFileSync(`${file}.import.json`, JSON.stringify(report, undefined, 2));
    console.log('Imported JSON data', report);
    publish(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
};

const openDatabase = async ({ file, importPath }: DatabaseOptions): Promise<Kysely<Database>> => {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }

  if (importPath !== undefined && !fs.existsSync(file)) {
    await createFromJson(file, importPath);
  }

  return connect(file, { wal: true });
};

export default openDatabase;
