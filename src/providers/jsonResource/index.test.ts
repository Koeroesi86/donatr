/**
 * @jest-environment node
 */
import fs from "node:fs";
import path from "node:path";
import JsonResource from "./index";
import {watchers} from "../../test/mocks/chokidar";
import {createTempDir, removeDir} from "../../test/createTempDir";

interface Item {
  id: string;
  name: string;
}

describe('JsonResource file watching', () => {
  let dir: string;
  let resource: JsonResource<Item>;
  const file = (id: string) => path.join(dir, `${id}.json`);

  beforeEach(() => {
    watchers.length = 0;
    dir = createTempDir();
    resource = new JsonResource<Item>(dir);
  });

  afterEach(() => removeDir(dir));

  it('serves items from the cache until the watcher reports a change', async () => {
    await resource.set({ id: 'a', name: 'Alpha' });
    fs.writeFileSync(file('a'), JSON.stringify({ id: 'a', name: 'Changed on disk' }));

    expect((await resource.one('a')).data?.name).toBe('Alpha');

    watchers[0].emit('all', 'change', file('a'));

    expect((await resource.one('a')).data?.name).toBe('Changed on disk');
  });

  it('picks up files added while the cache is warm', async () => {
    await resource.all();
    fs.writeFileSync(file('late'), JSON.stringify({ id: 'late', name: 'Late' }));
    watchers[0].emit('all', 'add', file('late'));

    expect((await resource.all()).data.map((item) => item.id)).toEqual(['late']);
  });

  it('keeps what it has when an added file is already known', async () => {
    await resource.set({ id: 'a', name: 'Alpha' });
    watchers[0].emit('all', 'add', file('a'));

    expect((await resource.one('a')).data?.name).toBe('Alpha');
  });

  it('forgets files that were deleted while the cache is warm', async () => {
    await resource.set({ id: 'a', name: 'Alpha' });
    await resource.all();
    fs.unlinkSync(file('a'));
    watchers[0].emit('all', 'unlink', file('a'));

    expect((await resource.all()).data).toEqual([]);
  });

  it('ignores the removal of a file it never knew', async () => {
    await resource.all();
    watchers[0].emit('all', 'unlink', file('unknown'));

    expect((await resource.all()).data).toEqual([]);
  });

  it('ignores events for files that are not json', async () => {
    await resource.set({ id: 'a', name: 'Alpha' });
    fs.writeFileSync(file('a'), JSON.stringify({ id: 'a', name: 'Changed on disk' }));
    watchers[0].emit('all', 'change', path.join(dir, 'a.txt'));

    expect((await resource.one('a')).data?.name).toBe('Alpha');
  });
});
