import React from "react";
import {screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditNeeds from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const mockApi = { all: jest.fn(), create: jest.fn() };

jest.mock('../../hooks/useApiClient', () => ({ __esModule: true, default: () => mockApi }));

const messages = { 'input.need.name.new': 'New need', 'input.need.urgent': 'Urgent' };

describe('<EditNeeds />', () => {
  beforeEach(() => {
    mockApi.all.mockReset().mockResolvedValue([]);
    mockApi.create.mockReset().mockResolvedValue([]);
  });

  it('adds a need with its category and urgency, then starts over', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EditNeeds locationId="l1" />, { messages });

    await user.type(screen.getByLabelText('New need'), 'Bread');
    await user.click(screen.getByRole('button', { name: 'need.category.food' }));
    await user.click(screen.getByRole('checkbox', { name: 'Urgent' }));
    await user.type(screen.getByLabelText('New need'), '{Enter}');

    expect(mockApi.create).toHaveBeenCalledWith({ name: 'Bread', locationId: 'l1', category: 'food', urgent: true });
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Urgent' })).not.toBeChecked());
    expect(screen.getByRole('button', { name: 'need.category.food' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('page.edit.saved');
  });

  it('tells when a need could not be saved', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockApi.create.mockRejectedValue(new Error('500'));
    const user = userEvent.setup();
    renderWithProviders(<EditNeeds locationId="l1" />, { messages });

    await user.type(screen.getByLabelText('New need'), 'Bread{Enter}');

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('page.edit.save.failed'));
    expect(screen.getByLabelText('New need')).toHaveValue('Bread');
    error.mockRestore();
  });
});
