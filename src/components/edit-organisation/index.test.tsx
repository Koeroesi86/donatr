import React from "react";
import {act, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditOrganisation from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {OrganisationResource} from "../../types";

const mockApi = { update: jest.fn(), remove: jest.fn() };

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: () => mockApi,
}));

const organisation: OrganisationResource = { id: 'o1', name: 'Red Cross', description: 'Helps' };

describe('<EditOrganisation />', () => {
  const onChange = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    onChange.mockReset();
    mockApi.update.mockReset().mockResolvedValue(organisation);
    mockApi.remove.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const setup = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const render = () => renderWithProviders(<EditOrganisation initialState={organisation} onChange={onChange} />);

  it('saves the edits once the editor stopped typing', async () => {
    const user = setup();
    render();

    await user.type(screen.getByLabelText('input.organisation.name'), ' Hungary');
    await act(() => jest.advanceTimersByTimeAsync(1999));
    expect(mockApi.update).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTimeAsync(1));

    expect(mockApi.update).toHaveBeenCalledTimes(1);
    expect(mockApi.update).toHaveBeenCalledWith({ ...organisation, name: 'Red Cross Hungary' });
    expect(onChange).toHaveBeenCalled();
  });

  it('keeps the edits of the other field', async () => {
    const user = setup();
    render();

    await user.type(screen.getByLabelText('input.organisation.name'), '!');
    await user.type(screen.getByLabelText('input.organisation.description'), ' a lot');
    await act(() => jest.advanceTimersByTimeAsync(2000));

    expect(mockApi.update).toHaveBeenCalledTimes(1);
    expect(mockApi.update).toHaveBeenCalledWith({ ...organisation, name: 'Red Cross!', description: 'Helps a lot' });
  });

  it('does not call back when saving fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockApi.update.mockRejectedValue(new Error('failed'));
    const user = setup();
    render();

    await user.type(screen.getByLabelText('input.organisation.name'), '!');
    await act(() => jest.advanceTimersByTimeAsync(2000));

    expect(console.error).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('removes the organisation once confirmed', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    const user = setup();
    render();

    await user.click(screen.getByRole('button', { name: 'input.delete' }));

    expect(mockApi.remove).toHaveBeenCalledWith(organisation);
    await act(() => jest.advanceTimersByTimeAsync(0));
    expect(onChange).toHaveBeenCalled();
  });

  it('keeps the organisation when the removal is not confirmed', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(false);
    const user = setup();
    render();

    await user.click(screen.getByRole('button', { name: 'input.delete' }));

    expect(mockApi.remove).not.toHaveBeenCalled();
  });
});
