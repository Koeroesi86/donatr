import getDistanceInKm from "./getDistanceInKm";

describe('getDistanceInKm', () => {
  it('is zero for the same point', () => {
    expect(getDistanceInKm({ lat: 47.5, lng: 19 }, { lat: 47.5, lng: 19 })).toBe(0);
  });

  it('measures the straight line between two cities', () => {
    // Budapest to Vienna
    expect(getDistanceInKm({ lat: 47.4979, lng: 19.0402 }, { lat: 48.2082, lng: 16.3738 })).toBeCloseTo(214, 0);
  });
});
