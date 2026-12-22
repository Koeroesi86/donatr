import type {Kysely} from "kysely";
import type {
  Access,
  AccessFilters,
  LocationResource,
  LocationsFilters,
  Need,
  NeedResource,
  NeedsFilters,
  OrganisationResource,
  Provider,
  ProviderResult,
  TranslationsResource,
} from "../../types";
import * as translations from "../translations";
import translate from "../translate";
import {matchesSearch} from "../../utils";
import type {DatabaseOptions} from "./open-database";
import openDatabase from "./open-database";
import {
  insertionOrder,
  saveAccess,
  saveLocation,
  saveNeed,
  saveOrganisation,
  saveTranslation,
  toAccess,
  toLocation,
  toNeed,
  toOrganisation,
} from "./records";
import type {Database} from "./schema.generated";
import { tableSchemas} from "./schema.generated";

type Resource = 'organisation' | 'location' | 'need' | 'access' | 'translation';

export default class SqliteProvider implements Provider {
  private connection?: Promise<Kysely<Database>>;

  constructor(private readonly options: DatabaseOptions) {}

  // opened on first use, a failure is retried on the next request
  private database = () => {
    this.connection ??= openDatabase(this.options).catch((error) => {
      this.connection = undefined;
      throw error;
    });

    return this.connection;
  };

  private lastModified = async (table: Resource): Promise<number> => {
    const db = await this.database();
    const row = await db.selectFrom(table).select((eb) => eb.fn.max('modified').as('modified')).executeTakeFirst();

    return row?.modified ?? 0;
  };

  private one = async <T>(table: Resource, id: string, map: (row: unknown) => T): Promise<ProviderResult<T | undefined>> => {
    const db = await this.database();
    const row = await db.selectFrom(table).selectAll().where('id', '=', id).executeTakeFirst();

    return row ? { result: map(row), modified: row.modified } : { result: undefined, modified: Date.now() };
  };

  private remove = async (table: Resource, id: string): Promise<void> => {
    const db = await this.database();
    await db.deleteFrom(table).where('id', '=', id).execute();
  };

  getOrganisation = (id: string) => this.one('organisation', id, toOrganisation);

  getOrganisations = async (): Promise<ProviderResult<OrganisationResource[]>> => {
    const db = await this.database();
    const rows = await db.selectFrom('organisation').selectAll().orderBy(insertionOrder).execute();

    return { result: rows.map(toOrganisation), modified: await this.lastModified('organisation') };
  };

  setOrganisation = async (organisation: OrganisationResource): Promise<void> => {
    await saveOrganisation(await this.database(), organisation, Date.now());
  };

  removeOrganisation = (id: string) => this.remove('organisation', id);

  getLocation = (id: string) => this.one('location', id, toLocation);

  getLocations = async (filters?: LocationsFilters): Promise<ProviderResult<LocationResource[]>> => {
    const db = await this.database();
    const query = db.selectFrom('location').selectAll().orderBy(insertionOrder);
    const rows = await (filters?.organisationId ? query.where('organisation_id', '=', filters.organisationId) : query).execute();

    return { result: rows.map(toLocation), modified: await this.lastModified('location') };
  };

  setLocation = async (location: LocationResource): Promise<void> => {
    await saveLocation(await this.database(), location, Date.now());
  };

  removeLocation = (id: string) => this.remove('location', id);

  getNeed = async (id: string, language?: string): Promise<ProviderResult<Need | undefined>> => {
    const { result, modified } = await this.one('need', id, toNeed);

    return {
      result: result && {
        ...result,
        name: language ? await translate(result.name, language) : result.name,
        originalName: result.name,
      },
      modified,
    };
  };

  getNeeds = async (filters?: NeedsFilters, language?: string): Promise<ProviderResult<Need[]>> => {
    const db = await this.database();
    const query = db.selectFrom('need').selectAll().orderBy(insertionOrder);
    const rows = await (filters?.locationId ? query.where('location_id', '=', filters.locationId) : query).execute();
    const needs = await Promise.all(rows.map(toNeed).map(async (need) => ({
      ...need,
      name: language ? await translate(need.name, language) : need.name,
      originalName: need.name,
    })));

    return {
      // searched here rather than in SQL, as it has to match the translated name
      result: needs.filter((need) => matchesSearch(need.name, filters?.search)),
      modified: await this.lastModified('need'),
    };
  };

  setNeed = async (need: NeedResource): Promise<void> => {
    await saveNeed(await this.database(), need, Date.now());
  };

  removeNeed = (id: string) => this.remove('need', id);

  private findAccesses = async (column: 'id' | 'code', value?: string): Promise<Access[]> => {
    const db = await this.database();
    const query = db.selectFrom('access').selectAll().orderBy(insertionOrder);
    const rows = await (value === undefined ? query : query.where(column, '=', value)).execute();
    const ids = rows.map((row) => row.id);
    const organisations = await db.selectFrom('access_organisation').selectAll().where('access_id', 'in', ids).orderBy(insertionOrder).execute();
    const locations = await db.selectFrom('access_location').selectAll().where('access_id', 'in', ids).orderBy(insertionOrder).execute();

    return rows.map((row) => toAccess(
      row,
      organisations.filter((link) => link.access_id === row.id).map((link) => link.organisation_id),
      locations.filter((link) => link.access_id === row.id).map((link) => link.location_id),
    ));
  };

  getAccesses = async (filters?: AccessFilters): Promise<ProviderResult<Access[]>> => ({
    result: await this.findAccesses('code', filters?.code || undefined),
    modified: await this.lastModified('access'),
  });

  getAccess = async (id: string): Promise<ProviderResult<Access | undefined>> => {
    const [result] = await this.findAccesses('id', id);
    const { modified } = await this.one('access', id, tableSchemas.access.parse);

    return { result, modified };
  };

  setAccess = async (access: Access): Promise<void> => {
    const db = await this.database();
    await db.transaction().execute((trx) => saveAccess(trx, access, Date.now()));
  };

  removeAccess = (id: string) => this.remove('access', id);

  getTranslation = async (id: string): Promise<ProviderResult<TranslationsResource>> => {
    const db = await this.database();
    const translation = await db.selectFrom('translation').selectAll().where('id', '=', id).executeTakeFirst();

    if (!translation) {
      return { result: { id: 'en', translations: translations.en }, modified: Date.now() };
    }

    const [result] = await this.withEntries([translation.id]);

    return {
      result: { ...result, translations: { ...translations.en, ...result.translations } },
      modified: translation.modified,
    };
  };

  getTranslations = async (): Promise<ProviderResult<TranslationsResource[]>> => {
    const db = await this.database();
    const rows = await db.selectFrom('translation').selectAll().orderBy(insertionOrder).execute();

    return {
      result: await this.withEntries(rows.map((row) => row.id)),
      modified: await this.lastModified('translation'),
    };
  };

  private withEntries = async (ids: string[]): Promise<TranslationsResource[]> => {
    const db = await this.database();
    const rows = await db.selectFrom('translation_entry').selectAll().where('translation_id', 'in', ids).orderBy(insertionOrder).execute();
    const entries = rows.map((row) => tableSchemas.translation_entry.parse(row));

    return ids.map((id) => ({
      id,
      translations: Object.fromEntries(
        entries.filter((entry) => entry.translation_id === id).map((entry) => [entry.key, entry.value]),
      ),
    }));
  };

  setTranslations = async (translation: TranslationsResource): Promise<void> => {
    const db = await this.database();
    await db.transaction().execute((trx) => saveTranslation(trx, translation, Date.now()));
  };

  close = async (): Promise<void> => {
    const db = await this.connection;
    this.connection = undefined;
    await db?.destroy();
  };
}
