import type {Kysely} from "kysely";
import { sql} from "kysely";
import type {Migration} from "kysely/migration";

const strict = sql`strict`;

const initial: Migration = {
  // migrations must not depend on the current database types, those change over time
  up: async (db: Kysely<unknown>) => {
    await db.schema.createTable('organisation')
      .addColumn('id', 'text', (c) => c.primaryKey().notNull())
      .addColumn('name', 'text', (c) => c.notNull())
      .addColumn('description', 'text')
      .addColumn('modified', 'real', (c) => c.notNull())
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('location')
      .addColumn('id', 'text', (c) => c.primaryKey().notNull())
      .addColumn('organisation_id', 'text', (c) => c.notNull().references('organisation.id').onDelete('cascade'))
      .addColumn('name', 'text', (c) => c.notNull())
      .addColumn('latitude', 'real')
      .addColumn('longitude', 'real')
      .addColumn('address', 'text')
      .addColumn('modified', 'real', (c) => c.notNull())
      .addCheckConstraint(
        'location_pin_is_complete',
        sql`(latitude is null) = (longitude is null) and (latitude is null) = (address is null)`,
      )
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('need')
      .addColumn('id', 'text', (c) => c.primaryKey().notNull())
      .addColumn('location_id', 'text', (c) => c.notNull().references('location.id').onDelete('cascade'))
      .addColumn('name', 'text', (c) => c.notNull())
      .addColumn('modified', 'real', (c) => c.notNull())
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('access')
      .addColumn('id', 'text', (c) => c.primaryKey().notNull())
      .addColumn('code', 'text', (c) => c.notNull())
      .addColumn('kind', 'text', (c) => c.notNull().check(sql`kind in ('full', 'organisations', 'locations')`))
      .addColumn('translations', 'integer', (c) => c.notNull().check(sql`translations in (0, 1)`))
      .addColumn('modified', 'real', (c) => c.notNull())
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('access_organisation')
      .addColumn('access_id', 'text', (c) => c.notNull().references('access.id').onDelete('cascade'))
      .addColumn('organisation_id', 'text', (c) => c.notNull().references('organisation.id').onDelete('cascade'))
      .addPrimaryKeyConstraint('access_organisation_pk', ['access_id', 'organisation_id'])
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('access_location')
      .addColumn('access_id', 'text', (c) => c.notNull().references('access.id').onDelete('cascade'))
      .addColumn('location_id', 'text', (c) => c.notNull().references('location.id').onDelete('cascade'))
      .addPrimaryKeyConstraint('access_location_pk', ['access_id', 'location_id'])
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('translation')
      .addColumn('id', 'text', (c) => c.primaryKey().notNull())
      .addColumn('modified', 'real', (c) => c.notNull())
      .modifyEnd(strict)
      .execute();

    await db.schema.createTable('translation_entry')
      .addColumn('translation_id', 'text', (c) => c.notNull().references('translation.id').onDelete('cascade'))
      .addColumn('key', 'text', (c) => c.notNull())
      .addColumn('value', 'text', (c) => c.notNull())
      .addPrimaryKeyConstraint('translation_entry_pk', ['translation_id', 'key'])
      .modifyEnd(strict)
      .execute();

    await db.schema.createIndex('location_organisation_id').on('location').column('organisation_id').execute();
    await db.schema.createIndex('need_location_id').on('need').column('location_id').execute();
    await db.schema.createIndex('access_code').on('access').column('code').execute();
    await db.schema.createIndex('access_organisation_organisation_id').on('access_organisation').column('organisation_id').execute();
    await db.schema.createIndex('access_location_location_id').on('access_location').column('location_id').execute();
  },
};

export default initial;
