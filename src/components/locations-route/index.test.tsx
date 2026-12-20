import React from "react";
import {screen} from "@testing-library/react";
import LocationsRoute from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import {Location, Organisation} from "../../types";

const mockApis = {
  locations: { all: jest.fn() },
  organisations: { all: jest.fn() },
  needs: { all: jest.fn() },
};

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: (resource: keyof typeof mockApis) => mockApis[resource],
}));
jest.mock('../map-block', () => ({
  __esModule: true,
  SizedMapBlock: () => <div />,
}));

const organisations: Organisation[] = [{ id: 'o1', name: 'Zebra Aid' }, { id: 'o2', name: 'Acorn Help' }];
const locations: Location[] = [
  { id: 'l1', organisationId: 'o1', name: 'Alpha Street' },
  { id: 'l2', organisationId: 'o2', name: 'Delta Street' },
  { id: 'l3', organisationId: 'o2', name: 'Bravo Street' },
];

describe('<LocationsRoute />', () => {
  beforeEach(() => {
    mockApis.locations.all.mockReset().mockResolvedValue(locations);
    mockApis.organisations.all.mockReset().mockResolvedValue(organisations);
    mockApis.needs.all.mockReset().mockResolvedValue([]);
  });

  it('leads with the organisation name, sorted by organisation and then location', async () => {
    renderWithProviders(<LocationsRoute />);

    await screen.findByText('Alpha Street');

    expect(screen.getAllByRole('link').map((item) => item.textContent)).toEqual([
      'Acorn HelpBravo Street',
      'Acorn HelpDelta Street',
      'Zebra AidAlpha Street',
    ]);
  });
});
