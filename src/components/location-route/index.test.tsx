import React from "react";
import {screen} from "@testing-library/react";
import LocationRoute from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Location, Need} from "../../types";

const mockClients = {
  locations: { one: jest.fn() },
  organisations: { one: jest.fn() },
  needs: { all: jest.fn() },
};

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: (resource: keyof typeof mockClients) => mockClients[resource],
}));
jest.mock('../map-block', () => ({
  __esModule: true,
  SizedMapBlock: () => <div>map</div>,
}));

const location: Location = { id: 'l1', organisationId: 'o1', name: 'North', location: { lat: 47, lng: 19, text: 'Main street 1' } };
const need = (id: string, name: string, extra?: Partial<Need>): Need => ({ id, name, originalName: name, locationId: 'l1', ...extra });

const renderLocation = () => renderWithProviders(<LocationRoute />, { route: '/locations/l1', routePath: '/locations/:locationId' });

describe('<LocationRoute />', () => {
  beforeEach(() => {
    mockClients.locations.one.mockReset().mockResolvedValue(location);
    mockClients.organisations.one.mockReset().mockResolvedValue({ id: 'o1', name: 'Red Cross' });
    mockClients.needs.all.mockReset().mockResolvedValue([
      need('n1', 'Bread', { category: 'food' }),
      need('n2', 'Soap', { urgentUntil: Date.now() + 60000 }),
    ]);
  });

  it('lists the needs of the location, urgent ones first', async () => {
    renderLocation();

    await screen.findByText('Bread');

    expect(screen.getAllByRole('listitem').filter((item) => item.textContent !== '/').map((item) => item.textContent))
      .toEqual(expect.arrayContaining(['Soapinput.need.urgent', 'need.category.foodBreadneed.category.food']));
    expect(screen.getByText('Soap').compareDocumentPosition(screen.getByText('Bread')))
      .toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('leads back to the organisation', async () => {
    renderLocation();

    expect(await screen.findByRole('link', { name: 'Red Cross' })).toHaveAttribute('href', '/organisations/o1');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('North');
  });

  it('shows the address with directions to it', async () => {
    renderLocation();

    expect(await screen.findByRole('link', { name: 'page.location.directions' }))
      .toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&destination=47,19');
    expect(screen.getByText('Main street 1')).toBeInTheDocument();
    expect(screen.getByText('map')).toBeInTheDocument();
  });

  it('offers neither map nor directions without coordinates, but still sharing', async () => {
    mockClients.locations.one.mockResolvedValue({ ...location, location: undefined });
    renderLocation();

    expect(await screen.findByRole('button', { name: 'page.location.share' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'page.location.directions' })).not.toBeInTheDocument();
    expect(screen.queryByText('map')).not.toBeInTheDocument();
  });
});
