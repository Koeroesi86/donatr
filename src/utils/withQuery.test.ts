import withQuery from "./withQuery";

describe('withQuery', () => {
  it('encodes the parameters', () => {
    expect(withQuery('/api/needs', { search: 'bread & butter' })).toBe('/api/needs?search=bread+%26+butter');
  });

  it('leaves out what is undefined', () => {
    expect(withQuery('/api/needs', { search: undefined, locationId: 'loc-1' })).toBe('/api/needs?locationId=loc-1');
  });

  it.each([undefined, {}, { search: undefined }])('keeps the url as it is for %o', (params) => {
    expect(withQuery('/api/needs', params)).toBe('/api/needs');
  });
});
