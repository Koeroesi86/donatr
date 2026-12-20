import placeName from "./place-name";

const locations = [{ id: 'l1', organisationId: 'o1', name: 'North' }];

describe('placeName', () => {
  it('names the organisation and the location', () => {
    expect(placeName('l1', locations, [{ id: 'o1', name: 'Red Cross' }])).toBe('Red Cross, North');
  });

  it('leaves out what is not known', () => {
    expect(placeName('l1', locations, [])).toBe('North');
    expect(placeName('l2', locations, [])).toBe('');
  });
});
