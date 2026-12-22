import type {Kysely, Transaction} from "kysely";
import { sql} from "kysely";
import {z} from "zod";
import type {Access, LocationResource, NeedResource, OrganisationResource, TranslationsResource} from "../../types";
import type {Database} from "./schema.generated";
import { tableSchemas} from "./schema.generated";
import {needCategories} from "../../utils/need-categories";

const accessBase = { id: z.string(), code: z.string(), translations: z.boolean().default(false) };

export const accessSchema = z.union([
  z.object({ ...accessBase, all: z.literal(true) }),
  z.object({ ...accessBase, organisationIds: z.array(z.string()) }),
  z.object({ ...accessBase, locationIds: z.array(z.string()) }),
]);

export const organisationSchema = z.object({ id: z.string(), name: z.string(), description: z.string().optional() });

export const locationSchema = z.object({
  id: z.string(),
  organisationId: z.string(),
  name: z.string(),
  location: z.object({ lat: z.number(), lng: z.number(), text: z.string() }).optional(),
});

export const needSchema = z.object({
  id: z.string(),
  locationId: z.string(),
  name: z.string(),
  urgentUntil: z.number().optional(),
  category: z.enum(needCategories).optional(),
});

export const translationSchema = z.object({ id: z.string(), translations: z.record(z.string(), z.string()) });

export const toOrganisation = (row: unknown): OrganisationResource => {
  const { id, name, description } = tableSchemas.organisation.parse(row);

  return { id, name, ...(description !== null && { description }) };
};

export const toLocation = (row: unknown): LocationResource => {
  const { id, organisation_id, name, latitude, longitude, address } = tableSchemas.location.parse(row);

  return {
    id,
    organisationId: organisation_id,
    name,
    // the table only allows a pin with all three values or none of them
    ...(latitude !== null && longitude !== null && address !== null && {
      location: { lat: latitude, lng: longitude, text: address },
    }),
  };
};

export const toNeed = (row: unknown): NeedResource => {
  const { id, location_id, name, urgent_until, category } = tableSchemas.need.parse(row);

  return {
    id,
    locationId: location_id,
    name,
    ...(urgent_until !== null && { urgentUntil: urgent_until }),
    ...(category !== null && { category: needSchema.shape.category.parse(category) }),
  };
};

export const toAccess = (row: unknown, organisationIds: string[], locationIds: string[]): Access => {
  const { id, code, kind, translations } = tableSchemas.access.parse(row);
  const base = { id, code, translations: translations === 1 };

  if (kind === 'full') {return { ...base, all: true };}
  if (kind === 'organisations') {return { ...base, organisationIds };}

  return { ...base, locationIds };
};

// Writes validate against the table schemas and only keep the known fields

export const saveOrganisation = async (db: Kysely<Database>, organisation: OrganisationResource, modified: number) => {
  const row = tableSchemas.organisation.parse({
    id: organisation.id,
    name: organisation.name,
    description: organisation.description ?? null,
    modified,
  });

  // never "insert or replace": replacing deletes the row first, which cascades to the children
  await db.insertInto('organisation').values(row).onConflict((c) => c.column('id').doUpdateSet(row)).execute();
};

export const saveLocation = async (db: Kysely<Database>, location: LocationResource, modified: number) => {
  const row = tableSchemas.location.parse({
    id: location.id,
    organisation_id: location.organisationId,
    name: location.name,
    latitude: location.location?.lat ?? null,
    longitude: location.location?.lng ?? null,
    address: location.location?.text ?? null,
    modified,
  });

  await db.insertInto('location').values(row).onConflict((c) => c.column('id').doUpdateSet(row)).execute();
};

export const saveNeed = async (db: Kysely<Database>, need: NeedResource, modified: number) => {
  const { category } = needSchema.parse(need);
  const row = tableSchemas.need.parse({
    id: need.id,
    location_id: need.locationId,
    name: need.name,
    urgent_until: need.urgentUntil ?? null,
    category: category ?? null,
    modified,
  });

  await db.insertInto('need').values(row).onConflict((c) => c.column('id').doUpdateSet(row)).execute();
};

export const saveAccess = async (trx: Transaction<Database>, input: Access, modified: number) => {
  const access = accessSchema.parse(input);
  const kind = ('all' in access && 'full') || ('organisationIds' in access && 'organisations') || 'locations';
  const row = tableSchemas.access.parse({
    id: access.id,
    code: access.code,
    kind,
    translations: Number(access.translations),
    modified,
  });
  const organisations = 'organisationIds' in access ? [...new Set(access.organisationIds)] : [];
  const locations = 'locationIds' in access ? [...new Set(access.locationIds)] : [];

  await trx.insertInto('access').values(row).onConflict((c) => c.column('id').doUpdateSet(row)).execute();
  await trx.deleteFrom('access_organisation').where('access_id', '=', row.id).execute();
  await trx.deleteFrom('access_location').where('access_id', '=', row.id).execute();

  if (organisations.length) {
    await trx.insertInto('access_organisation')
      .values(organisations.map((organisation_id) => ({ access_id: row.id, organisation_id })))
      .execute();
  }

  if (locations.length) {
    await trx.insertInto('access_location')
      .values(locations.map((location_id) => ({ access_id: row.id, location_id })))
      .execute();
  }
};

export const saveTranslation = async (trx: Transaction<Database>, translation: TranslationsResource, modified: number) => {
  const row = tableSchemas.translation.parse({ id: translation.id, modified });
  const entries = z.array(tableSchemas.translation_entry).parse(
    Object.entries(translation.translations).map(([key, value]) => ({ translation_id: row.id, key, value })),
  );

  await trx.insertInto('translation').values(row).onConflict((c) => c.column('id').doUpdateSet(row)).execute();
  await trx.deleteFrom('translation_entry').where('translation_id', '=', row.id).execute();

  if (entries.length) {
    await trx.insertInto('translation_entry').values(entries).execute();
  }
};

/** Insertion order, which stays the same when a row is updated */
export const insertionOrder = sql`rowid`;
