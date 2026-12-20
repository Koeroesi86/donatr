import fs from "node:fs";
import path from "node:path";

export type SeedData = Record<string, Record<string, object>>;

// written as the former JSON storage, which the database imports when it is created
export const writeSeed = (dir: string, data: SeedData) => Object.entries(data).forEach(([kind, items]) => {
  fs.mkdirSync(path.join(dir, kind), { recursive: true });
  Object.entries(items).forEach(([id, item]) =>
    fs.writeFileSync(path.join(dir, kind, `${id}.json`), JSON.stringify(item)));
});
