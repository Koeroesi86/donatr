import React from "react";
import {act, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LocationPicker from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const mockGeocode = jest.fn();
const mockReverse = jest.fn();
let mockClick: (event: { latlng: { lat: number; lng: number } }) => void = () => undefined;

jest.mock('leaflet-control-geocoder', () => ({
  geocoders: {
    Nominatim: class {
      geocode = (...args: unknown[]) => mockGeocode(...args);
      reverse = (...args: unknown[]) => mockReverse(...args);
    },
  },
}));
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TileLayer: () => null,
  Popup: ({ children }: { children: React.ReactNode }) => <div>popup {children}</div>,
  Marker: ({ position, children }: { position: { lat: number; lng: number }; children: React.ReactNode }) => (
    <div>marker at {position.lat},{position.lng} {children}</div>
  ),
  useMap: () => ({ getZoom: () => 12 }),
  useMapEvents: (handlers: { click: typeof mockClick }) => {
    mockClick = handlers.click;
    return null;
  },
}));

const budapest = { lat: 47.5, lng: 19, text: 'Budapest' };
const result = { center: { lat: 47.5, lng: 19 }, name: 'Budapest' };

describe('<LocationPicker />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockGeocode.mockReset().mockResolvedValue([]);
    mockReverse.mockReset().mockResolvedValue([]);
  });

  afterEach(() => jest.useRealTimers());

  const setup = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

  it('cannot be saved before a place is picked', () => {
    renderWithProviders(<LocationPicker onSave={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'input.location.set.location.label' })).toBeDisabled();
    expect(screen.queryByText(/marker at/)).not.toBeInTheDocument();
  });

  it('starts with the given place', async () => {
    const onSave = jest.fn();
    const user = setup();
    renderWithProviders(<LocationPicker picked={budapest} onSave={onSave} />);

    expect(screen.getByLabelText('input.location.search.location.label')).toHaveValue('Budapest');
    expect(screen.getByText(/marker at 47.5,19/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'input.location.set.location.label' }));

    expect(onSave).toHaveBeenCalledWith(budapest);
  });

  it('searches for the typed place once the typing paused, and picks a result', async () => {
    mockGeocode.mockImplementation(async (term: string) => term === 'Bud' ? [result] : []);
    const onSave = jest.fn();
    const user = setup();
    renderWithProviders(<LocationPicker onSave={onSave} />);

    await user.type(screen.getByLabelText('input.location.search.location.label'), 'Bud');
    expect(mockGeocode).not.toHaveBeenCalledWith('Bud');
    await act(() => jest.advanceTimersByTimeAsync(1000));
    await user.click(await screen.findByRole('option', { name: 'Budapest' }));

    expect(screen.getByText(/marker at 47.5,19/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'input.location.set.location.label' }));
    expect(onSave).toHaveBeenCalledWith(budapest);
  });

  it('picks the place clicked on the map', async () => {
    mockReverse.mockResolvedValue([{ center: { lat: 46, lng: 18 }, name: 'Pécs' }]);
    renderWithProviders(<LocationPicker onSave={jest.fn()} />);

    act(() => mockClick({ latlng: { lat: 46.1, lng: 18.1 } }));

    expect(await screen.findByText(/marker at 46,18/)).toBeInTheDocument();
    expect(mockReverse).toHaveBeenCalledWith({ lat: 46.1, lng: 18.1 }, 12);
    expect(screen.getByRole('button', { name: 'input.location.set.location.label' })).toBeEnabled();
  });

  it('ignores a click on the map where nothing is known', async () => {
    renderWithProviders(<LocationPicker onSave={jest.fn()} />);

    act(() => mockClick({ latlng: { lat: 0, lng: 0 } }));
    await waitFor(() => expect(mockReverse).toHaveBeenCalled());

    expect(screen.queryByText(/marker at/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'input.location.set.location.label' })).toBeDisabled();
  });
});
