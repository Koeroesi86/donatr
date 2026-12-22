/**
 * @jest-environment node
 */
import fs from "node:fs";
import path from "node:path";
import generateSchema from "../../../../src/providers/sqlite/generate-schema";

const file = path.resolve(__dirname, '../../../../src/providers/sqlite/schema.generated.ts');

describe('database schema', () => {
  it('is up to date with the migrations, run `npm run db:schema` if not', async () => {
    const generated = await generateSchema();

    if (process.env.UPDATE_DB_SCHEMA) {fs.writeFileSync(file, generated);}

    expect(fs.readFileSync(file, 'utf8')).toBe(generated);
  });
});
