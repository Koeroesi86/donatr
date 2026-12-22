// Serves ./build, as it gets deployed, with a freshly seeded database.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import en from '../../src/providers/translations/en.ts';
import {seed} from './seed.mts';

const root = path.resolve(import.meta.dirname, '../..');
const dataPath = path.join(root, '.cache/e2e-data');
const records = { ...seed, translation: { en: { id: 'en', translations: en } } };

fs.rmSync(dataPath, { recursive: true, force: true });
for (const [kind, items] of Object.entries(records)) {
  fs.mkdirSync(path.join(dataPath, kind), { recursive: true });
  for (const [id, item] of Object.entries(items)) {
    fs.writeFileSync(path.join(dataPath, kind, `${id}.json`), JSON.stringify(item));
  }
}

spawn(path.join(root, 'node_modules/.bin/nws-cli'), ['--config', path.join(import.meta.dirname, 'server.config.js')], {
  stdio: 'inherit',
}).on('exit', (code) => process.exit(code ?? 1));
