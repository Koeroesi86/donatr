import getLanguageName from "./get-language-name";

describe('getLanguageName', () => {
  it('names the language in that language, capitalised', () => {
    expect(getLanguageName('en-GB', ['en-GB'])).toBe('English');
    expect(getLanguageName('hu-HU', ['hu-HU'])).toBe('Magyar');
    expect(getLanguageName('uk-UA', ['uk-UA'])).toBe('Українська');
  });

  it('names the region when two translations share the language', () => {
    expect(getLanguageName('en-GB', ['en-GB', 'en-US'])).toBe('British English');
    expect(getLanguageName('en-US', ['en-GB', 'en-US'])).toBe('American English');
  });

  it('only reads the language of a locale which is not a translation', () => {
    expect(getLanguageName('en-US@posix', ['en-GB', 'en-US'])).toBe('English');
  });
});
