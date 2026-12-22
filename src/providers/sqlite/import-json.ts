import fs from "node:fs";
import path from "node:path";
import type {Kysely, Transaction} from "kysely";
import {z, ZodError} from "zod";
import {
  accessSchema,
  locationSchema,
  needSchema,
  organisationSchema,
  saveAccess,
  saveLocation,
  saveNeed,
  saveOrganisation,
  saveTranslation,
  translationSchema,
} from "./records";
import type {Database} from "./schema.generated";

interface ImportReport {
  imported: Record<string, number>;
  skipped: string[];
  droppedFields: Record<string, number>;
  droppedReferences: string[];
}

const recordSchema = z.looseObject({ id: z.string() });
type JsonRecord = z.infer<typeof recordSchema>;

interface Collection {
  folder: string;
  fields: string[];
  save: (trx: Transaction<Database>, record: JsonRecord, modified: number, report: ImportReport) => Promise<void>;
}

const keepExisting = async (
  trx: Transaction<Database>,
  table: 'organisation' | 'location',
  accessId: string,
  ids: string[],
  report: ImportReport,
) => {
  const rows = await trx.selectFrom(table).select('id').where('id', 'in', ids).execute();
  const existing = new Set(rows.map((row) => row.id));
  report.droppedReferences.push(
    ...ids.filter((id) => !existing.has(id)).map((id) => `access ${accessId}: unknown ${table} ${id}`),
  );

  return ids.filter((id) => existing.has(id));
};

// Ordered so that referenced records are inserted first
const collections: Collection[] = [
  {
    folder: 'organisation',
    fields: ['id', 'name', 'description'],
    save: (trx, record, modified) => saveOrganisation(trx, organisationSchema.parse(record), modified),
  },
  {
    folder: 'location',
    fields: ['id', 'organisationId', 'name', 'location'],
    save: (trx, record, modified) => saveLocation(trx, locationSchema.parse(record), modified),
  },
  {
    folder: 'need',
    fields: ['id', 'locationId', 'name'],
    save: (trx, record, modified) => saveNeed(trx, needSchema.parse(record), modified),
  },
  {
    folder: 'access',
    fields: ['id', 'code', 'all', 'translations', 'organisationIds', 'locationIds'],
    save: async (trx, record, modified, report) => {
      const access = accessSchema.parse(record);

      if ('organisationIds' in access) {
        access.organisationIds = await keepExisting(trx, 'organisation', access.id, access.organisationIds, report);
      }

      if ('locationIds' in access) {
        access.locationIds = await keepExisting(trx, 'location', access.id, access.locationIds, report);
      }

      await saveAccess(trx, access, modified);
    },
  },
  {
    folder: 'translation',
    fields: ['id', 'translations'],
    save: (trx, record, modified) => saveTranslation(trx, translationSchema.parse(record), modified),
  },
];

// 19 is SQLITE_CONSTRAINT, the upper bits of errcode hold the extended code
const constraintErrorSchema = z.object({ errcode: z.number().refine((code) => code % 256 === 19) });

// anything else, like a full disk, has to abort the import
const isInvalidRecord = (error: unknown) =>
  error instanceof SyntaxError || error instanceof ZodError || constraintErrorSchema.safeParse(error).success;

const countDroppedFields = (report: ImportReport, { folder, fields }: Collection, record: object) => {
  for (const key of Object.keys(record).filter((field) => !fields.includes(field))) {
    report.droppedFields[`${folder}.${key}`] = (report.droppedFields[`${folder}.${key}`] ?? 0) + 1;
  }
};

const importFile = async (
  trx: Transaction<Database>,
  collection: Collection,
  file: string,
  report: ImportReport,
) => {
  const { folder, save } = collection;

  try {
    const record = recordSchema.parse(JSON.parse(await fs.promises.readFile(file, 'utf8')));
    const { mtimeMs } = await fs.promises.stat(file);
    await save(trx, record, mtimeMs, report);

    report.imported[folder] += 1;
    countDroppedFields(report, collection, record);
  } catch (error) {
    if (!isInvalidRecord(error)) {throw error;}

    report.skipped.push(`${folder}/${path.basename(file)}: ${error.message}`);
  }
};

const listFiles = async (folder: string) => {
  if (!fs.existsSync(folder)) {return [];}

  const names = await fs.promises.readdir(folder);

  return names.filter((name) => name.endsWith('.json')).toSorted().map((name) => path.join(folder, name));
};

/** Reads the data of the former JSON file storage into an empty database */
const importJson = (db: Kysely<Database>, basePath: string): Promise<ImportReport> =>
  db.transaction().execute(async (trx) => {
    const report: ImportReport = { imported: {}, skipped: [], droppedFields: {}, droppedReferences: [] };

    for (const collection of collections) {
      report.imported[collection.folder] = 0;

      // the files are imported one after the other, inside one transaction
      // oxlint-disable no-await-in-loop
      for (const file of await listFiles(path.join(basePath, collection.folder))) {
        await importFile(trx, collection, file, report);
      }
      // oxlint-enable no-await-in-loop
    }

    return report;
  });

export default importJson;
