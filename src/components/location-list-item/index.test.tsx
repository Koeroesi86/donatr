import React from "react";
import {screen} from "@testing-library/react";
import LocationListItem from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import {Location} from "../../types";

const location: Location = { id: 'l1', organisationId: 'o1', name: 'North Branch' };
const state = { organisations: { o1: { id: 'o1', name: 'Red Cross' } } };

describe('<LocationListItem />', () => {
  it('leads with the location name by default, as on the organisation page', () => {
    renderWithProviders(<LocationListItem location={location} needs={[]} />, { state });

    expect(screen.getByRole('link')).toHaveTextContent(/^North BranchRed Cross$/);
  });

  it('can lead with the organisation name', () => {
    renderWithProviders(<LocationListItem location={location} needs={[]} organisationFirst />, { state });

    expect(screen.getByRole('link')).toHaveTextContent(/^Red CrossNorth Branch$/);
  });
});
