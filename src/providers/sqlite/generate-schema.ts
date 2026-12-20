import {Kysely, sql} from "kysely";
import {z} from "zod";
import migrate from "./migrate";
import createNodeSqliteDialect from "./node-sqlite-dialect";

const tableSchema = z.object({ name: z.string() });
const columnSchema = z.object({ name: z.string(), type: z.enum(['TEXT', 'INTEGER', 'REAL']), notnull: z.number() });

// STRICT tables only allow these declared types
const zodTypes = { TEXT: 'z.string()', INTEGER: 'z.int()', REAL: 'z.number()' };

const toProperty = ({ name, type, notnull }: z.infer<typeof columnSchema>) =>
  `    ${name}: ${zodTypes[type]}${notnull ? '' : '.nullable()'},`;

const toTable = async (db: Kysely<unknown>, table: string) => {
  const { rows } = await sql`select name, type, "notnull" from pragma_table_info(${table}) order by cid`.execute(db);
  const properties = rows.map((row) => toProperty(columnSchema.parse(row)));

  return [`  ${table}: z.object({`, ...properties, '  }),'].join('\n');
};

/** Builds the Zod schemas of the tables as they are after running every migration */
const generateSchema = async (): Promise<string> => {
  const db = new Kysely<unknown>({ dialect: createNodeSqliteDialect(':memory:', { wal: false }) });
  await migrate(db);

  const { rows } = await sql`
    select name from pragma_table_list
    where schema = 'main' and type = 'table' and name not like 'sqlite_%' and name not like 'kysely_%'
    order by name
  `.execute(db);
  const tables = await Promise.all(rows.map((row) => toTable(db, tableSchema.parse(row).name)));
  await db.destroy();

  return `// Generated from the migrations by \`npm run db:schema\`. Do not edit.
import {z} from "zod";

export const tableSchemas = {
${tables.join('\n')}
};

export type Database = { [Table in keyof typeof tableSchemas]: z.infer<(typeof tableSchemas)[Table]> };
`;
};

export default generateSchema;
