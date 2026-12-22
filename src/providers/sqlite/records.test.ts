/**
 * @jest-environment node
 */
import type {Kysely} from "kysely";
import openDatabase from "./open-database";
import {saveAccess, saveLocation, saveOrganisation} from "./records";
import type {Database} from "./schema.generated";

describe('records', () => {
  let db: Kysely<Database>;

  beforeEach(async () => {
    db = await openDatabase({ file: ':memory:' });
    await saveOrganisation(db, { id: 'org-1', name: 'Red Cross' }, 1);
    await saveOrganisation(db, { id: 'org-2', name: 'Food Bank' }, 1);
    await saveLocation(db, { id: 'loc-1', organisationId: 'org-1', name: 'North' }, 1);
    await saveLocation(db, { id: 'loc-2', organisationId: 'org-2', name: 'South' }, 1);
  });

  afterEach(() => db.destroy());

  describe('saveLocation', () => {
    it('stores a location without a position', async () => {
      await expect(db.selectFrom('location').selectAll().where('id', '=', 'loc-1').executeTakeFirstOrThrow())
        .resolves.toMatchObject({ organisation_id: 'org-1', name: 'North', latitude: null, longitude: null, address: null });
    });

    it('stores the position and the address', async () => {
      await saveLocation(db, {
        id: 'loc-1',
        organisationId: 'org-1',
        name: 'North',
        location: { lat: 47.5, lng: 19.04, text: 'Budapest' },
      }, 2);

      await expect(db.selectFrom('location').selectAll().where('id', '=', 'loc-1').executeTakeFirstOrThrow())
        .resolves.toMatchObject({ latitude: 47.5, longitude: 19.04, address: 'Budapest', modified: 2 });
    });

    it('updates the row in place', async () => {
      await saveLocation(db, { id: 'loc-1', organisationId: 'org-2', name: 'Renamed' }, 3);

      const rows = await db.selectFrom('location').selectAll().execute();

      expect(rows).toHaveLength(2);
      expect(rows.find((row) => row.id === 'loc-1')).toMatchObject({ organisation_id: 'org-2', name: 'Renamed' });
    });

    it('rejects a location that is not valid', async () => {
      await expect(saveLocation(db, { id: 'loc-3', name: 'No organisation' } as never, 1)).rejects.toThrow(/organisation_id/);
    });
  });

  describe('saveAccess', () => {
    const accessRow = (id: string) => db.selectFrom('access').selectAll().where('id', '=', id).executeTakeFirstOrThrow();
    const organisationsOf = async (id: string) =>
      (await db.selectFrom('access_organisation').select('organisation_id').where('access_id', '=', id).execute())
        .map((row) => row.organisation_id).toSorted();
    const locationsOf = async (id: string) =>
      (await db.selectFrom('access_location').select('location_id').where('access_id', '=', id).execute())
        .map((row) => row.location_id).toSorted();
    const save = (access: Parameters<typeof saveAccess>[1], modified = 1) =>
      db.transaction().execute((trx) => saveAccess(trx, access, modified));

    it('stores full access without any links', async () => {
      await save({ id: 'a', code: 'full', all: true, translations: true });

      await expect(accessRow('a')).resolves.toMatchObject({ code: 'full', kind: 'full', translations: 1 });
      await expect(organisationsOf('a')).resolves.toEqual([]);
      await expect(locationsOf('a')).resolves.toEqual([]);
    });

    it('stores organisation access with its organisations once each', async () => {
      await save({ id: 'a', code: 'orgs', organisationIds: ['org-1', 'org-2', 'org-1'], translations: false });

      await expect(accessRow('a')).resolves.toMatchObject({ kind: 'organisations', translations: 0 });
      await expect(organisationsOf('a')).resolves.toEqual(['org-1', 'org-2']);
      await expect(locationsOf('a')).resolves.toEqual([]);
    });

    it('stores location access with its locations', async () => {
      await save({ id: 'a', code: 'locs', locationIds: ['loc-1', 'loc-2'], translations: false });

      await expect(accessRow('a')).resolves.toMatchObject({ kind: 'locations' });
      await expect(locationsOf('a')).resolves.toEqual(['loc-1', 'loc-2']);
    });

    it('replaces the links when the access is saved again', async () => {
      await save({ id: 'a', code: 'orgs', organisationIds: ['org-1'], translations: false });
      await save({ id: 'a', code: 'locs', locationIds: ['loc-2'], translations: true }, 2);

      await expect(accessRow('a')).resolves.toMatchObject({ code: 'locs', kind: 'locations', translations: 1, modified: 2 });
      await expect(organisationsOf('a')).resolves.toEqual([]);
      await expect(locationsOf('a')).resolves.toEqual(['loc-2']);
    });

    it('rejects an access that is not valid', async () => {
      await expect(save({ id: 'a', code: 'broken' } as never)).rejects.toThrow(/Invalid input/);
    });
  });
});
