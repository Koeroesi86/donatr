import React from "react";
import {screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditAccesses from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Access, OrganisationResource} from "../../types";

const mockApi = { all: jest.fn(), update: jest.fn(), create: jest.fn() };
let mockOrganisations: OrganisationResource[] | undefined;

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: () => mockApi,
}));
jest.mock('../../hooks/useOrganisations', () => ({
  __esModule: true,
  default: () => mockOrganisations,
}));
jest.mock('../../hooks/useLocations', () => ({
  __esModule: true,
  default: () => [],
}));

const accesses: Access[] = [
  { id: 'a2', code: 'zulu', all: true },
  { id: 'a1', code: 'alpha', translations: false, organisationIds: ['o1'] },
  { id: 'a3', code: 'mine', all: true },
];

describe('<EditAccesses />', () => {
  beforeEach(() => {
    mockOrganisations = [{ id: 'o1', name: 'Red Cross' }];
    mockApi.all.mockReset().mockImplementation(async () => [...accesses]);
    mockApi.update.mockReset().mockResolvedValue(undefined);
    mockApi.create.mockReset().mockResolvedValue(undefined);
  });

  const render = () => renderWithProviders(<EditAccesses currentCode="mine" />);

  it('waits for the organisations', () => {
    mockOrganisations = undefined;
    render();

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('lists the other accesses by code, without the one in use', async () => {
    render();

    await screen.findByText('alpha');

    expect(screen.getAllByRole('button').map((button) => button.textContent).filter(Boolean)).toEqual(['alpha', 'zulu', 'page.edit.accesses.new.title']);
  });

  it('saves a changed access and reloads', async () => {
    render();
    await screen.findByText('alpha');

    await userEvent.type(screen.getAllByLabelText('input.access.code')[0], '2');

    await waitFor(() => expect(mockApi.update).toHaveBeenCalledWith({ ...accesses[1], code: 'alpha2' }));
    await waitFor(() => expect(mockApi.all).toHaveBeenCalledTimes(2));
  });

  it('creates an access without an id, reloads and starts a new one', async () => {
    render();
    await screen.findByText('alpha');
    const codes = () => screen.getAllByLabelText('input.access.code');

    await userEvent.type(codes()[2], 'new-code');
    await userEvent.click(screen.getByTestId('AddIcon').closest('button') as HTMLButtonElement);

    expect(mockApi.create).toHaveBeenCalledWith({ all: true, code: 'new-code' });
    await waitFor(() => expect(mockApi.all).toHaveBeenCalledTimes(2));
  });
});
