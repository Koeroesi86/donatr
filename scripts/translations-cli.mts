import {mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {z} from 'zod';

const baseUrl = process.env.DONATR_URL ?? 'https://donatr.eu';
const textsSchema = z.record(z.string(), z.string());
const resourceSchema = z.object({ id: z.string(), translations: textsSchema });

const request = async (url: string, init?: RequestInit) => {
  const response = await fetch(`${baseUrl}/api/${url}`, init);
  if (!response.ok) {
    throw new Error(`${init?.method ?? 'GET'} ${url}: ${response.status}`);
  }
  return response;
};

const getAll = async () => z.array(resourceSchema).parse(await (await request('translations')).json());

// the English endpoint answers with the built-in texts of the deployed version
const getSource = async () => resourceSchema.parse(await (await request('translations/en')).json()).translations;

const missing = async () => {
  const [source, languages] = await Promise.all([getSource(), getAll()]);
  const keysByLanguage = Object.fromEntries(
    // english is the source, there is nothing to translate
    languages
      .filter(({ id }) => id !== 'en')
      .map(({ id, translations }) => [id, Object.keys(source).filter((key) => !translations[key])]),
  );
  const keys = new Set(Object.values(keysByLanguage).flat());

  console.log(JSON.stringify({
    source: Object.fromEntries([...keys].map((key) => [key, source[key]])),
    missing: keysByLanguage,
  }, undefined, 2));
};

const add = async (file: string) => {
  const code = process.env.TRANSLATE_CODE;
  if (!code) {
    throw new Error('TRANSLATE_CODE is not set');
  }

  const additions = z.record(z.string(), textsSchema).parse(JSON.parse(await readFile(file, 'utf8')));
  const source = await getSource();
  const unknownKeys = Object.values(additions).flatMap(Object.keys).filter((key) => !(key in source));
  if (unknownKeys.length) {
    throw new Error(`Keys not in the English source: ${unknownKeys.join(', ')}`);
  }

  const token = (await request(`resolve-access/${encodeURIComponent(code)}`)).headers.get('x-access-token');
  if (!token) {
    throw new Error('No access token returned');
  }

  const current = await getAll();
  const backup = path.join(await mkdtemp(path.join(tmpdir(), 'donatr-translations-')), 'backup.json');
  await writeFile(backup, JSON.stringify(current, undefined, 2));
  console.log(`backup: ${backup}`);

  // saving replaces every text of a language, so the existing ones are sent along and win
  for (const [id, texts] of Object.entries(additions)) {
    const existing = current.find((language) => language.id === id)?.translations ?? {};
    const added = Object.keys(texts).filter((key) => !existing[key]);
    const filled = Object.fromEntries(added.map((key) => [key, texts[key]]));

    // one language at a time, so a failure stops before the next one is replaced
    // oxlint-disable-next-line no-await-in-loop
    await request(`translations/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-access-token': token },
      body: JSON.stringify({ id, translations: { ...existing, ...filled } }),
    });
    console.log(`${id}: added ${added.length}`);
  }
};

export const run = async ([command, file]: string[]) => {
  const commands: Record<string, () => Promise<void>> = {
    missing,
    add: () => add(file),
  };

  if (!commands[command]) {
    throw new Error('Usage: node scripts/translations.mts missing | add <file.json>');
  }

  await commands[command]();
};
