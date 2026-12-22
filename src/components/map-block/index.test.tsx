import React from "react";
import {render} from "@testing-library/react";
import {Map} from "leaflet";
import {SizedMapBlock} from "./index";

const position = { lat: 47.5, lng: 19 };
const nearby = [{ lat: 47.6, lng: 19.1 }];

describe('<MapBlock />', () => {
  let fitBounds: jest.SpyInstance;

  beforeEach(() => {
    fitBounds = jest.spyOn(Map.prototype, 'fitBounds');
  });

  afterEach(() => fitBounds.mockRestore());

  const renderMap = (focus?: { position: typeof position; nearby: typeof nearby }) =>
    <SizedMapBlock center={position} markers={[]} focus={focus} />;

  // fallow-ignore-next-line low-signal-test -- the call on the leaflet map is the only way the view is moved
  it('leaves the view alone without a position', () => {
    render(renderMap());

    expect(fitBounds).not.toHaveBeenCalled();
  });

  // fallow-ignore-next-line low-signal-test -- the call on the leaflet map is the only way the view is moved
  it('zooms to the position and the places nearby, once for each position', () => {
    const { rerender } = render(renderMap());

    rerender(renderMap({ position, nearby }));
    rerender(renderMap({ position, nearby: [...nearby] }));

    expect(fitBounds).toHaveBeenCalledTimes(1);
    expect(fitBounds).toHaveBeenCalledWith([[47.5, 19], [47.6, 19.1]], { padding: [32, 32], maxZoom: 14 });

    rerender(renderMap({ position: { ...position }, nearby }));

    expect(fitBounds).toHaveBeenCalledTimes(2);
  });
});
