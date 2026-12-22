import path from "node:path";
import {JsonProvider, MockProvider, SqliteProvider} from "../providers";
import type {Provider} from "../types";

const createProvider = (variant: 'json'|'sqlite'|'mock'): Provider => {
  const basePath = process.env.DATA_BASE_PATH ?? '';

  switch (variant) {
    case 'json':
      return new JsonProvider({ basePath });
    case 'sqlite':
      return new SqliteProvider({
        file: process.env.DATABASE_PATH ?? path.resolve(basePath, 'donatr.db'),
        importPath: basePath,
      });
    case 'mock':
      return new MockProvider();
    default: throw new Error(`Unknown variant: ${variant}`);
  }
};

export default createProvider;
