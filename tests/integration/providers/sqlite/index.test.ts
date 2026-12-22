/**
 * @jest-environment node
 */
import fs from "node:fs";
import path from "node:path";
import SqliteProvider from "../../../../src/providers/sqlite";
import {createTempDir, removeDir} from "../../../../src/test/createTempDir";
import {en} from "../../../../src/providers/translations";

describe('SqliteProvider', () => {
  let dir: string;
  let file: string;
  let providers: SqliteProvider[];

  const open = (importPath?: string) => {
    const provider = new SqliteProvider({ file, importPath });
    providers.push(provider);
    return provider;
  };

  const writeJson = (kind: string, id: string, content: unknown) => {
    fs.mkdirSync(path.join(dir, kind), { recursive: true });
    fs.writeFileSync(path.join(dir, kind, `${id}.json`), typeof content === 'string' ? content : JSON.stringify(content));
  };

  const report = () => JSON.parse(fs.readFileSync(`${file}.import.json`, 'utf8'));

  beforeEach(() => {
    dir = createTempDir();
    file = path.join(dir, 'donatr.db');
    providers = [];
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    await Promise.all(providers.map((provider) => provider.close()));
    removeDir(dir);
  });

  describe('importing the json files', () => {
    const pin = { lat: 47.5, lng: 19, text: 'Budapest' };

    beforeEach(() => {
      writeJson('organisation', 'org-1', { id: 'org-1', name: 'Red Cross', description: 'Help' });
      writeJson('location', 'loc-1', { id: 'loc-1', organisationId: 'org-1', name: 'North', location: pin, needs: [{ id: 'old' }] });
      writeJson('need', 'need-1', { id: 'need-1', locationId: 'loc-1', name: 'Bread' });
      writeJson('access', 'a-1', { id: 'a-1', code: 'one', organisationIds: ['org-1', 'gone'], translations: false });
      writeJson('translation', 'hu', { id: 'hu', translations: { 'site.name': 'Segítsünk' } });
    });

    it('takes over every record with its modification time, without unknown fields', async () => {
      fs.utimesSync(path.join(dir, 'organisation', 'org-1.json'), 1000, 1000);
      const provider = open(dir);

      expect(await provider.getOrganisation('org-1')).toEqual({
        result: { id: 'org-1', name: 'Red Cross', description: 'Help' },
        modified: 1000000,
      });
      expect((await provider.getLocations()).result).toEqual([{ id: 'loc-1', organisationId: 'org-1', name: 'North', location: pin }]);
      expect((await provider.getNeeds()).result.map((n) => n.id)).toEqual(['need-1']);
      expect((await provider.getAccess('a-1')).result).toEqual({ id: 'a-1', code: 'one', organisationIds: ['org-1'], translations: false });
      expect((await provider.getTranslation('hu')).result.translations).toEqual({ ...en, 'site.name': 'Segítsünk' });
      expect(report()).toEqual({
        imported: { organisation: 1, location: 1, need: 1, access: 1, translation: 1 },
        skipped: [],
        droppedFields: { 'location.needs': 1 },
        droppedReferences: ['access a-1: unknown organisation gone'],
      });
    });

    it('skips and reports orphaned and broken records', async () => {
      writeJson('need', 'orphan', { id: 'orphan', locationId: 'gone', name: 'Water' });
      writeJson('need', 'nameless', { id: 'nameless', locationId: 'loc-1' });
      writeJson('need', 'truncated', '{"id":');

      expect((await open(dir).getNeeds()).result.map((n) => n.id)).toEqual(['need-1']);
      expect(report().skipped.map((s: string) => s.split(':')[0])).toEqual(['need/nameless.json', 'need/orphan.json', 'need/truncated.json']);
    });

    it('imports only once', async () => {
      await open(dir).removeNeed('need-1');

      expect((await open(dir).getNeeds()).result).toEqual([]);
    });

    it('leaves no database behind when it fails, and tries again', async () => {
      fs.mkdirSync(path.join(dir, 'need', 'unreadable.json'));
      const provider = open(dir);

      await expect(provider.getNeeds()).rejects.toThrow('EISDIR');
      expect(fs.readdirSync(dir).filter((name) => name.startsWith('donatr'))).toEqual([]);

      fs.rmdirSync(path.join(dir, 'need', 'unreadable.json'));

      expect((await provider.getNeeds()).result).toHaveLength(1);
    });
  });

  describe('integrity', () => {
    let provider: SqliteProvider;

    beforeEach(async () => {
      provider = open();
      await provider.setOrganisation({ id: 'org-1', name: 'Red Cross' });
      await provider.setLocation({ id: 'loc-1', organisationId: 'org-1', name: 'North' });
    });

    it('rejects records pointing to nothing', async () => {
      await expect(provider.setNeed({ id: 'n', locationId: 'gone', name: 'Water' })).rejects.toThrow('FOREIGN KEY');
      await expect(provider.setLocation({ id: 'l', organisationId: 'gone', name: 'Water' })).rejects.toThrow('FOREIGN KEY');
      await expect(provider.setAccess({ id: 'a', code: 'c', locationIds: ['gone'], translations: false })).rejects.toThrow('FOREIGN KEY');
      expect((await provider.getAccesses()).result).toEqual([]);
    });

    it('keeps the children when their parent is updated', async () => {
      await provider.setNeed({ id: 'n', locationId: 'loc-1', name: 'Water' });
      await provider.setOrganisation({ id: 'org-1', name: 'Renamed' });

      expect((await provider.getNeeds()).result).toHaveLength(1);
    });

    it('unlinks removed locations from accesses', async () => {
      await provider.setAccess({ id: 'a', code: 'c', locationIds: ['loc-1'], translations: false });
      await provider.removeOrganisation('org-1');

      expect((await provider.getAccess('a')).result).toEqual({ id: 'a', code: 'c', locationIds: [], translations: false });
    });

    it('handles concurrent writes', async () => {
      await Promise.all(['hu', 'de', 'fr'].map((id) => provider.setTranslations({ id, translations: { a: id } })));

      expect((await provider.getTranslations()).result.map((t) => t.id).toSorted()).toEqual(['de', 'fr', 'hu']);
    });
  });
});
