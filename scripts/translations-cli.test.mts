/**
 * @jest-environment node
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {run} from './translations-cli.mts';

interface Call {
  url: string;
  init?: RequestInit;
}

const source = { 'a.title': 'Title', 'a.text': 'Text' };
const languages = [
  { id: 'en', translations: source },
  { id: 'hu-HU', translations: { 'a.title': 'Cím' } },
  { id: 'de-DE', translations: source },
];

const json = (body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status: 200, headers });

describe('translations script', () => {
  let dir: string;
  let calls: Call[];
  let responses: Record<string, () => Response>;
  let logs: string[];
  const originalCode = process.env.TRANSLATE_CODE;

  const additionsFile = (additions: unknown) => {
    const file = path.join(dir, 'additions.json');
    fs.writeFileSync(file, JSON.stringify(additions));
    return file;
  };

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'donatr-script-test-'));
    calls = [];
    logs = [];
    responses = {
      'GET translations': () => json(languages),
      'GET translations/en': () => json(languages[0]),
      'GET resolve-access/secret': () => json({}, { 'x-access-token': 'token' }),
    };
    process.env.TRANSLATE_CODE = 'secret';
    jest.spyOn(console, 'log').mockImplementation((message: unknown) => {
      logs.push(String(message));
    });
    jest.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input).replace(/^.*\/api\//, '');
      calls.push({ url, init });
      const respond = responses[`${init?.method ?? 'GET'} ${url}`] ?? (() => new Response('', { status: init?.method === 'PUT' ? 200 : 404 }));
      return respond();
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    fs.rmSync(dir, { recursive: true, force: true });
    process.env.TRANSLATE_CODE = originalCode;
  });

  it('explains the usage for an unknown command', async () => {
    await expect(run(['nope'])).rejects.toThrow('Usage: node scripts/translations.mts');
    await expect(run([])).rejects.toThrow('Usage');
  });

  describe('missing', () => {
    it('lists the keys each language lacks, with the English text', async () => {
      await run(['missing']);

      expect(JSON.parse(logs[0])).toEqual({
        source: { 'a.text': 'Text' },
        missing: { 'hu-HU': ['a.text'], 'de-DE': [] },
      });
    });

    it('fails when the site does not answer', async () => {
      responses['GET translations'] = () => new Response('', { status: 500 });

      await expect(run(['missing'])).rejects.toThrow('GET translations: 500');
    });
  });

  describe('add', () => {
    it('needs the access code', async () => {
      delete process.env.TRANSLATE_CODE;

      await expect(run(['add', additionsFile({})])).rejects.toThrow('TRANSLATE_CODE is not set');
      expect(calls).toEqual([]);
    });

    it('refuses keys that are not in the English source', async () => {
      await expect(run(['add', additionsFile({ 'hu-HU': { 'unknown.key': 'x' } })])).rejects.toThrow('Keys not in the English source: unknown.key');
      expect(calls.some(({ init }) => init?.method === 'PUT')).toBe(false);
    });

    it('fails when no access token comes back', async () => {
      responses['GET resolve-access/secret'] = () => json({});

      await expect(run(['add', additionsFile({ 'hu-HU': { 'a.text': 'Szöveg' } })])).rejects.toThrow('No access token returned');
    });

    it('saves a backup and sends the existing texts along with the added ones', async () => {
      await run(['add', additionsFile({ 'hu-HU': { 'a.text': 'Szöveg', 'a.title': 'Overwritten' } })]);

      const put = calls.find(({ init }) => init?.method === 'PUT');
      const backup = logs[0].replace('backup: ', '');

      expect(put?.url).toBe('translations/hu-HU');
      expect(put?.init?.headers).toMatchObject({ 'x-access-token': 'token' });
      expect(JSON.parse(String(put?.init?.body))).toEqual({
        id: 'hu-HU',
        translations: { 'a.title': 'Cím', 'a.text': 'Szöveg' },
      });
      expect(JSON.parse(fs.readFileSync(backup, 'utf8'))).toEqual(languages);
      expect(logs).toContain('hu-HU: added 1');
      fs.rmSync(path.dirname(backup), { recursive: true, force: true });
    });

    it('adds a language that does not exist yet', async () => {
      await run(['add', additionsFile({ 'fr-FR': { 'a.title': 'Titre' } })]);

      const put = calls.find(({ init }) => init?.method === 'PUT');

      expect(put?.url).toBe('translations/fr-FR');
      expect(JSON.parse(String(put?.init?.body)).translations).toEqual({ 'a.title': 'Titre' });
      expect(logs).toContain('fr-FR: added 1');
      fs.rmSync(path.dirname(logs[0].replace('backup: ', '')), { recursive: true, force: true });
    });
  });
});
