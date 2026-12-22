import React from "react";
import {act, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LocationsRoute from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Location, Organisation} from "../../types";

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
  FillMapBlock: ({ markers, onLocate }: { markers: { key: string; highlighted: boolean; onClick: () => void }[]; onLocate: () => void }) => (
    <>
      {markers.map((m) => <button key={m.key} onClick={m.onClick}>{m.key}</button>)}
      <div>highlighted: {markers.filter((m) => m.highlighted).map((m) => m.key).join()}</div>
      <button onClick={onLocate}>locate</button>
    </>
  ),
}));

const getCurrentPosition = jest.fn();
const grantPosition = (latitude: number, longitude: number) =>
  getCurrentPosition.mockImplementation((success) => success({ coords: { latitude, longitude } }));
const denyPosition = () => getCurrentPosition.mockImplementation((_, failure) => failure({ code: 1 }));

const names = () => screen.getAllByRole('link').map((item) => item.textContent);
const chip = (id: string) => screen.getByRole('button', { name: id });

const organisations: Organisation[] = [{ id: 'o1', name: 'Zebra Aid' }, { id: 'o2', name: 'Acorn Help' }];
const locations: Location[] = [
  { id: 'l1', organisationId: 'o1', name: 'Alpha Street', location: { lat: 47, lng: 19, text: 'Budapest' } },
  { id: 'l2', organisationId: 'o2', name: 'Delta Street', location: { lat: 48.2, lng: 16.4, text: 'Vienna' } },
  { id: 'l3', organisationId: 'o2', name: 'Bravo Street' },
];

describe('<LocationsRoute />', () => {
  beforeEach(() => {
    Reflect.deleteProperty(window, 'matchMedia');
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
    getCurrentPosition.mockReset();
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

  it('shows the picked place instead of the list on narrow screens', async () => {
    const user = userEvent.setup();
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: true,
      media: query,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));
    renderWithProviders(<LocationsRoute />);
    await screen.findByText('Alpha Street');

    await user.click(screen.getByRole('button', { name: 'l1-marker' }));
    expect(names()).toEqual(['Alpha Street', 'page.location.directions']);

    await user.click(screen.getByRole('button', { name: 'input.close' }));
    expect(names()).toHaveLength(3);
  });

  it('highlights the pin of the hovered or focused location', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LocationsRoute />);
    const item = (await screen.findByText('Alpha Street')).closest('a') as HTMLAnchorElement;

    await user.hover(item);
    expect(screen.getByText('highlighted: l1-marker')).toBeInTheDocument();

    await user.unhover(item);
    expect(screen.getByText('highlighted:')).toBeInTheDocument();

    act(() => item.focus());
    expect(screen.getByText('highlighted: l1-marker')).toBeInTheDocument();
  });

  it('sorts by distance once the position is known, with places without coordinates last', async () => {
    grantPosition(48.2, 16.4);
    renderWithProviders(<LocationsRoute />);

    await screen.findByText('Alpha Street');

    expect(names()).toEqual([
      expect.stringMatching(/^Acorn HelpDelta Street0 km$/),
      expect.stringMatching(/^Zebra AidAlpha Street236 km$/),
      'Acorn HelpBravo Street',
    ]);
    expect(chip('input.locations.sort.distance')).toHaveAttribute('aria-pressed', 'true');
  });

  it('can be switched back to sorting by name', async () => {
    const user = userEvent.setup();
    grantPosition(47, 19);
    renderWithProviders(<LocationsRoute />);
    await screen.findByText('Alpha Street');

    await user.click(chip('input.locations.sort.name'));

    expect(names()[0]).toMatch(/^Acorn HelpBravo Street/);
    expect(names()[2]).toMatch(/^Zebra AidAlpha Street/);
  });

  it('keeps the name order and says why when the position is denied', async () => {
    denyPosition();
    renderWithProviders(<LocationsRoute />);

    await screen.findByText('Alpha Street');

    expect(names()[0]).toBe('Acorn HelpBravo Street');
    expect(screen.getByRole('alert')).toHaveTextContent('page.locations.position.unavailable');
  });

  it('asks again when distance is picked', async () => {
    const user = userEvent.setup();
    denyPosition();
    renderWithProviders(<LocationsRoute />);
    await screen.findByText('Alpha Street');
    grantPosition(47, 19);

    await user.click(chip('input.locations.sort.distance'));

    expect(names()[0]).toMatch(/^Zebra AidAlpha Street/);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('asks again when the locate button of the map is used', async () => {
    const user = userEvent.setup();
    denyPosition();
    renderWithProviders(<LocationsRoute />);
    await screen.findByText('Alpha Street');
    grantPosition(47, 19);

    await user.click(screen.getByRole('button', { name: 'locate' }));

    expect(names()[0]).toMatch(/^Zebra AidAlpha Street/);
  });

  it('works without geolocation support', async () => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: undefined });
    renderWithProviders(<LocationsRoute />);

    await screen.findByText('Alpha Street');

    expect(names()[0]).toBe('Acorn HelpBravo Street');
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('narrows the list by organisation, location or address', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LocationsRoute />);
    await screen.findByText('Alpha Street');
    const search = screen.getByRole('searchbox', { name: 'input.locations.search.label' });

    await user.type(search, 'vienna');
    expect(names()).toEqual(['Acorn HelpDelta Street']);

    await user.clear(search);
    await user.type(search, 'zebra');
    expect(names()).toEqual(['Zebra AidAlpha Street']);

    await user.clear(search);
    await user.type(search, 'bravo');
    expect(names()).toEqual(['Acorn HelpBravo Street']);

    await user.type(search, 'x');
    expect(screen.getByText('page.locations.search.empty')).toBeInTheDocument();
  });

  it('can show only the locations with an urgent need', async () => {
    const user = userEvent.setup();
    mockApis.needs.all.mockResolvedValue([
      { id: 'n1', name: 'Bread', locationId: 'l1', urgentUntil: Date.now() + 60000 },
      { id: 'n2', name: 'Soap', locationId: 'l2' },
    ]);
    renderWithProviders(<LocationsRoute />);
    await screen.findByText('Alpha Street');

    await user.click(chip('input.locations.filter.urgent'));

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link')).toHaveTextContent('Alpha Street');
  });
});
