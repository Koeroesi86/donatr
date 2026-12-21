import React from "react";
import {screen} from "@testing-library/react";
import LocationPopup from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

describe('<LocationPopup />', () => {
  it('links to the location and to its place on Google Maps', () => {
    renderWithProviders(<LocationPopup id="l1" location={{ lat: 47, lng: 19, text: 'Budapest' }} />);

    expect(screen.getByRole('link', { name: 'Budapest' })).toHaveAttribute('href', '/locations/l1');
    expect(screen.getByRole('link', { name: 'Google' })).toHaveAttribute('href', 'https://maps.google.com/maps?q=47,19');
  });
});
