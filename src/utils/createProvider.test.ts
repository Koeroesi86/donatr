/**
 * @jest-environment node
 */
import path from "node:path";
import createProvider from "./createProvider";

const mockJson = jest.fn();
const mockSqlite = jest.fn();
const mockMock = jest.fn();

jest.mock('../providers', () => ({
  JsonProvider: function JsonProvider(options: unknown) { mockJson(options); },
  SqliteProvider: function SqliteProvider(options: unknown) { mockSqlite(options); },
  MockProvider: function MockProvider() { mockMock(); },
}));

describe('createProvider', () => {
  const env = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.DATA_BASE_PATH;
    delete process.env.DATABASE_PATH;
  });

  afterAll(() => {
    process.env = env;
  });

  it('creates the json provider in the data folder', () => {
    process.env.DATA_BASE_PATH = '/data';
    createProvider('json');

    expect(mockJson).toHaveBeenCalledWith({ basePath: '/data' });
  });

  it('creates the sqlite provider with the database next to the data', () => {
    process.env.DATA_BASE_PATH = '/data';
    createProvider('sqlite');

    expect(mockSqlite).toHaveBeenCalledWith({ file: path.resolve('/data', 'donatr.db'), importPath: '/data' });
  });

  it('takes the database file from DATABASE_PATH when it is set', () => {
    process.env.DATA_BASE_PATH = '/data';
    process.env.DATABASE_PATH = '/elsewhere/my.db';
    createProvider('sqlite');

    expect(mockSqlite).toHaveBeenCalledWith({ file: '/elsewhere/my.db', importPath: '/data' });
  });

  it('creates the mock provider', () => {
    createProvider('mock');

    expect(mockMock).toHaveBeenCalledTimes(1);
  });

  it('rejects an unknown variant', () => {
    expect(() => createProvider('nope' as 'json')).toThrow('Unknown variant: nope');
  });
});
