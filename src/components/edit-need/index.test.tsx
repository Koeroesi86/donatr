import React from "react";
import {screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditNeed from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Need} from "../../types";

const mockApi = { update: jest.fn(), remove: jest.fn() };

jest.mock('../../hooks/useApiClient', () => ({ __esModule: true, default: () => mockApi }));

const need: Need = { id: 'n1', locationId: 'l1', name: 'Bread', originalName: 'Bread' };
const sent = { id: 'n1', locationId: 'l1', name: 'Bread' };

const renderNeed = (urgentUntil?: number) => renderWithProviders(
  <EditNeed need={{ ...need, urgentUntil }} onUpdate={jest.fn()} onRemove={jest.fn()} />,
  { messages: { 'input.need.urgent': 'Urgent', 'input.need.urgent.until': 'Urgent until', 'input.need.urgent.renew': 'Renew' } },
);

describe('<EditNeed />', () => {
  beforeEach(() => {
    mockApi.update.mockReset().mockResolvedValue(need);
  });

  it('marks a need urgent', async () => {
    renderNeed();

    await userEvent.click(screen.getByRole('checkbox', { name: 'Urgent' }));

    await waitFor(() => expect(mockApi.update).toHaveBeenCalledWith({ ...sent, urgent: true }));
    expect(screen.queryByRole('button', { name: 'Renew' })).not.toBeInTheDocument();
  });

  it('renews or ends the urgency', async () => {
    renderNeed(Date.now() + 60000);

    await userEvent.click(screen.getByRole('button', { name: 'Renew' }));
    expect(mockApi.update).toHaveBeenLastCalledWith({ ...sent, urgent: true });

    await userEvent.click(screen.getByRole('checkbox', { name: 'Urgent until' }));
    expect(mockApi.update).toHaveBeenLastCalledWith({ ...sent, urgent: false });
  });

  it('sets the category', async () => {
    renderNeed();

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'need.category.food' }));

    expect(mockApi.update).toHaveBeenLastCalledWith({ ...sent, category: 'food' });
  });

  it('removes the category', async () => {
    renderWithProviders(<EditNeed need={{ ...need, category: 'food' }} onUpdate={jest.fn()} onRemove={jest.fn()} />);

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'input.need.category.none' }));

    expect(mockApi.update).toHaveBeenLastCalledWith({ ...sent, category: null });
  });

  it('shows a need as not urgent once the urgency ran out', () => {
    renderNeed(Date.now() - 1000);

    expect(screen.getByRole('checkbox', { name: 'Urgent' })).not.toBeChecked();
  });
});
