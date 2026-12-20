// Generated from the migrations by `npm run db:schema`. Do not edit.
import {z} from "zod";

export const tableSchemas = {
  access: z.object({
    id: z.string(),
    code: z.string(),
    kind: z.string(),
    translations: z.int(),
    modified: z.number(),
  }),
  access_location: z.object({
    access_id: z.string(),
    location_id: z.string(),
  }),
  access_organisation: z.object({
    access_id: z.string(),
    organisation_id: z.string(),
  }),
  location: z.object({
    id: z.string(),
    organisation_id: z.string(),
    name: z.string(),
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    address: z.string().nullable(),
    modified: z.number(),
  }),
  need: z.object({
    id: z.string(),
    location_id: z.string(),
    name: z.string(),
    modified: z.number(),
    urgent_until: z.number().nullable(),
    category: z.string().nullable(),
  }),
  organisation: z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    modified: z.number(),
  }),
  translation: z.object({
    id: z.string(),
    modified: z.number(),
  }),
  translation_entry: z.object({
    translation_id: z.string(),
    key: z.string(),
    value: z.string(),
  }),
};

export type Database = { [Table in keyof typeof tableSchemas]: z.infer<(typeof tableSchemas)[Table]> };
