import React from "react";
import {act, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditLocation from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {LocationResource, PickedLocation} from "../../types";

const mockApi = { update: jest.fn(), remove: jest.fn() };
const place: PickedLocation = { lat: 47.5, lng: 19, text: 'Budapest' };

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: () => mockApi,
}));
jest.mock('../edit-needs', () => ({
  __esModule: true,
  default: ({ locationId }: { locationId: string }) => <div>needs of {locationId}</div>,
}));
jest.mock('../location-picker', () => ({
  __esModule: true,
  default: ({ onSave }: { onSave: (picked: PickedLocation) => void }) => <button onClick={() => onSave(place)}>pick the place</button>,
}));

const location: LocationResource = { id: 'l1', organisationId: 'o1', name: 'North' };

describe('<EditLocation />', () => {
  const onChange = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    onChange.mockReset();
    mockApi.update.mockReset().mockResolvedValue(location);
    mockApi.remove.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const setup = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const render = (initialState = location) => renderWithProviders(<EditLocation initialState={initialState} onChange={onChange} />);

  it('edits the needs of the location', () => {
    render();

    expect(screen.getByText('needs of l1')).toBeInTheDocument();
  });

  it('saves the name once the editor stopped typing', async () => {
    const user = setup();
    render();

    await user.type(screen.getByLabelText('input.location.name'), ' side');
    expect(mockApi.update).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTimeAsync(2000));

    expect(mockApi.update).toHaveBeenCalledWith({ ...location, name: 'North side' });
    expect(onChange).toHaveBeenCalled();
  });

  it('names the picked place, or asks for one', () => {
    const { unmount } = render({ ...location, location: place });
    expect(screen.getByRole('button', { name: 'Budapest' })).toBeInTheDocument();
    unmount();

    render();
    expect(screen.getByRole('button', { name: 'input.location.pick.location.label' })).toBeInTheDocument();
  });

  it('saves the place picked in the dialog and closes it', async () => {
    const user = setup();
    render();

    await user.click(screen.getByRole('button', { name: 'input.location.pick.location.label' }));
    await user.click(screen.getByRole('button', { name: 'pick the place' }));

    expect(mockApi.update).toHaveBeenCalledWith({ ...location, location: place });
    await act(() => jest.advanceTimersByTimeAsync(0));
    expect(onChange).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'pick the place' })).not.toBeInTheDocument());
  });

  it('keeps the dialog open when saving the place fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockApi.update.mockRejectedValue(new Error('failed'));
    const user = setup();
    render();

    await user.click(screen.getByRole('button', { name: 'input.location.pick.location.label' }));
    await user.click(screen.getByRole('button', { name: 'pick the place' }));
    await act(() => jest.advanceTimersByTimeAsync(0));

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'pick the place' })).toBeInTheDocument();
  });

  it('removes the location once confirmed', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    const user = setup();
    render();

    await user.click(screen.getByRole('button', { name: 'input.delete' }));
    expect(mockApi.remove).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'input.delete' }));

    expect(mockApi.remove).toHaveBeenCalledWith(location);
    await act(() => jest.advanceTimersByTimeAsync(0));
    expect(onChange).toHaveBeenCalled();
  });
});
