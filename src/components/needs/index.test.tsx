import React from "react";
import {screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Needs from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Location, Need} from "../../types";

const mockNeedsApi = { all: jest.fn() };
const mockLocationsApi = { all: jest.fn() };
const mockOrganisationsApi = { all: jest.fn() };
const mockClients = { needs: mockNeedsApi, locations: mockLocationsApi, organisations: mockOrganisationsApi };

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: (resource: keyof typeof mockClients) => mockClients[resource],
}));
jest.mock('../map-block', () => ({
  __esModule: true,
  SizedMapBlock: ({ markers }: { markers: { key: string }[] }) => <div>map with {markers.length} markers</div>,
}));

const need = (id: string, name: string, locationId: string): Need => ({ id, name, originalName: name, locationId });
const bread = need('n1', 'Fresh bread', 'l1');
const blankets = need('n2', 'Blankets', 'l2');
const withGeo: Location = { id: 'l1', organisationId: 'o1', name: 'North', location: { lat: 47, lng: 19, text: 'Budapest' } };
const withoutGeo: Location = { id: 'l2', organisationId: 'o1', name: 'South' };

const renderNeeds = (route = '/needs') => renderWithProviders(<Needs />, {
  route,
  messages: { 'input.needs.search.label': 'Search needs' },
});

describe('<Needs />', () => {
  beforeEach(() => {
    mockNeedsApi.all.mockReset().mockResolvedValue([blankets, bread]);
    mockLocationsApi.all.mockReset().mockResolvedValue([withGeo, withoutGeo]);
    mockOrganisationsApi.all.mockReset().mockResolvedValue([{ id: 'o1', name: 'Red Cross' }]);
  });

  afterEach(() => jest.useRealTimers());

  it('lists the needs sorted by name, each linking to the place asking for it', async () => {
    renderNeeds();

    await screen.findByText('Red Cross, South');

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'BlanketsRed Cross, South',
      'Fresh breadRed Cross, North',
    ]);
    expect(screen.getByRole('link', { name: /Blankets/ })).toHaveAttribute('href', '/locations/l2');
    expect(screen.getByRole('link', { name: /Fresh bread/ })).toHaveAttribute('href', '/locations/l1');
  });

  it('lists the urgent needs first in their own section, without those no longer urgent', async () => {
    mockNeedsApi.all.mockResolvedValue([
      { ...blankets, urgentUntil: Date.now() - 1000 },
      { ...bread, urgentUntil: Date.now() + 60000 },
    ]);
    renderNeeds();

    await screen.findByText('Red Cross, South');

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'page.needs.heading',
      'page.needs.category.heading',
      'page.needs.urgent.title',
      'page.needs.other.title',
    ]);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Fresh breadRed Cross, Northinput.need.urgent',
      'BlanketsRed Cross, South',
    ]);
  });

  it('filters by category, keeping the choice in the url next to the search', async () => {
    const user = userEvent.setup();
    mockNeedsApi.all.mockResolvedValue([blankets, { ...bread, category: 'food' }]);
    renderNeeds('/needs?s=b');
    await screen.findByText('Red Cross, North');
    expect(await screen.findByText('map with 1 markers')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'need.category.food 1' }));

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['need.category.foodFresh breadRed Cross, North']);
    expect(screen.getByRole('button', { name: 'need.category.food 1' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Search needs')).toHaveValue('b');

    await user.click(screen.getByRole('button', { name: 'input.needs.category.all 2' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('starts with the category from the url, also without a search', async () => {
    mockNeedsApi.all.mockResolvedValue([blankets, { ...bread, category: 'food' }]);
    renderNeeds('/needs?category=food');

    await screen.findByText('Fresh bread');
    await waitFor(() => expect(mockNeedsApi.all).toHaveBeenCalled());

    expect(screen.queryByText('Blankets')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'need.category.food 1' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('marks the locations of the listed needs on the map, without those lacking coordinates', async () => {
    renderNeeds();

    expect(await screen.findByText('map with 1 markers')).toBeInTheDocument();
    expect(screen.getByText('page.needs.map.caption')).toBeInTheDocument();
  });

  it('searches as the visitor types', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    mockNeedsApi.all.mockImplementation(async ({ search }: { search: string }) => search ? [bread] : [blankets, bread]);
    renderNeeds();
    await screen.findByText('Blankets');

    await user.type(screen.getByLabelText('Search needs'), 'bread');

    await waitFor(() => expect(mockNeedsApi.all).toHaveBeenLastCalledWith({ search: 'bread' }));
    await waitFor(() => expect(screen.queryByText('Blankets')).not.toBeInTheDocument());
    expect(screen.getByText('Fresh bread')).toBeInTheDocument();
  });

  it('shows no map when none of the listed needs has coordinates', async () => {
    mockNeedsApi.all.mockResolvedValue([blankets]);
    renderNeeds();

    await screen.findByText('Red Cross, South');

    expect(screen.queryByText(/map with/)).not.toBeInTheDocument();
  });

  it('starts with the search term from the url', async () => {
    renderNeeds('/needs?s=flour');

    expect(screen.getByLabelText('Search needs')).toHaveValue('flour');
    await waitFor(() => expect(mockNeedsApi.all).toHaveBeenCalledWith({ search: 'flour' }));
  });

  it('clears the search', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderNeeds('/needs?s=flour');
    await screen.findByText('Blankets');

    await user.click(screen.getByRole('button', { name: 'input.search.clear' }));

    expect(screen.getByLabelText('Search needs')).toHaveValue('');
    await waitFor(() => expect(mockNeedsApi.all).toHaveBeenLastCalledWith({ search: '' }));
  });
});
