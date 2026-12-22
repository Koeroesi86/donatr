import React from "react";
import {screen} from "@testing-library/react";
import LocationListItem from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Location} from "../../types";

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

  it('counts the needs, and those still urgent', () => {
    const need = { id: 'n1', name: 'Bread', originalName: 'Bread', locationId: 'l1' };
    renderWithProviders(
      <LocationListItem location={location} needs={[need, { ...need, id: 'n2', urgentUntil: Date.now() + 60000 }]} />,
      { state },
    );

    expect(screen.getByRole('link')).toHaveTextContent(/page\.locations\.needs\.countpage\.locations\.urgent\.count$/);
  });
});
