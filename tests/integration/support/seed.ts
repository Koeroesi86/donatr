import fs from "node:fs";
import path from "node:path";

type SeedData = Record<string, Record<string, object>>;

// written as the former JSON storage, which the database imports when it is created
export const writeSeed = (dir: string, data: SeedData) => {
  for (const [kind, items] of Object.entries(data)) {
    fs.mkdirSync(path.join(dir, kind), { recursive: true });
    for (const [id, item] of Object.entries(items)) {
      fs.writeFileSync(path.join(dir, kind, `${id}.json`), JSON.stringify(item));
    }
  }
};
