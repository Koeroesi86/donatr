import React from "react";
import {screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditWorkspace from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const mockClients = {
  organisations: { all: jest.fn(), create: jest.fn() },
  locations: { all: jest.fn(), create: jest.fn() },
};

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: (resource: keyof typeof mockClients) => mockClients[resource],
}));
jest.mock('../edit-organisation', () => ({
  __esModule: true,
  default: ({ initialState }: { initialState: { name: string } }) => <div>settings of {initialState.name}</div>,
}));
jest.mock('../edit-location', () => ({
  __esModule: true,
  default: ({ initialState }: { initialState: { name: string } }) => <div>editor of {initialState.name}</div>,
}));

const ownIds = ['o1'];
const locationIds = ['l2'];

describe('<EditWorkspace />', () => {
  beforeEach(() => {
    mockClients.organisations.all.mockReset().mockResolvedValue([{ id: 'o1', name: 'Red Cross' }, { id: 'o2', name: 'Food Bank' }]);
    mockClients.locations.all.mockReset().mockResolvedValue([
      { id: 'l1', organisationId: 'o1', name: 'North' },
      { id: 'l2', organisationId: 'o2', name: 'South' },
    ]);
    mockClients.locations.create.mockReset().mockResolvedValue([]);
  });

  it('starts on an organisation and opens its locations', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EditWorkspace />);

    expect(await screen.findByText('settings of Food Bank')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'North' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Red Cross' }));
    await user.click(screen.getByRole('button', { name: 'North' }));

    expect(screen.getByText('editor of North')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'input.organisation.name.new' })).toBeInTheDocument();
  });

  it('adds a location to the open organisation', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EditWorkspace organisationIds={ownIds} />);

    await user.click(await screen.findByRole('button', { name: 'input.location.name.new' }));
    await user.type(screen.getByLabelText('input.location.name.new'), 'East{Enter}');

    expect(mockClients.locations.create).toHaveBeenCalledWith({ name: 'East', organisationId: 'o1' });
    await waitFor(() => expect(mockClients.locations.all).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('button', { name: 'Food Bank' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'input.organisation.name.new' })).not.toBeInTheDocument();
  });

  it('lets a location owner edit only the locations', async () => {
    renderWithProviders(<EditWorkspace locationIds={locationIds} />);

    expect(await screen.findByText('editor of South')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Food Bank' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Red Cross|North|name\.new/ })).not.toBeInTheDocument();
  });
});
