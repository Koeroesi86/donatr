import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OrganisationsRoute from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Need, Organisation} from "../../types";

const organisations: Organisation[] = [
  { id: 'o1', name: 'Red Cross' },
  { id: 'o2', name: 'Élelmiszerbank' },
];

jest.mock('../../hooks/useOrganisations', () => ({ __esModule: true, default: () => organisations }));
jest.mock('../../hooks/useLocations', () => ({
  __esModule: true,
  default: () => [{ id: 'l1', organisationId: 'o1', name: 'North' }],
}));
let mockNeeds: Need[] = [];
jest.mock('../../hooks/useNeeds', () => ({ __esModule: true, default: () => mockNeeds }));

const renderOrganisations = (route = '/organisations') => renderWithProviders(<OrganisationsRoute />, {
  route,
  messages: {
    'input.organisations.search.label': 'Search organisations',
    'input.search.clear': 'Clear search',
    'page.organisations.search.empty': 'Nothing found',
  },
});

const listed = () => organisations
  .map(({ name }) => name)
  .filter((name) => screen.queryByRole('link', { name }));

describe('<OrganisationsRoute />', () => {
  it('narrows the list by name, ignoring case and accents', async () => {
    const user = userEvent.setup();
    renderOrganisations();

    await user.type(screen.getByLabelText('Search organisations'), 'elelm');

    expect(listed()).toEqual(['Élelmiszerbank']);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('restores the list when the search is cleared', async () => {
    const user = userEvent.setup();
    renderOrganisations('/organisations?s=red');
    expect(listed()).toEqual(['Red Cross']);

    await user.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(screen.getByLabelText('Search organisations')).toHaveValue('');
    expect(listed()).toEqual(['Red Cross', 'Élelmiszerbank']);
  });

  it('explains an empty result', async () => {
    const user = userEvent.setup();
    renderOrganisations();

    await user.type(screen.getByLabelText('Search organisations'), 'zzz');

    expect(listed()).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('Nothing found');
  });

  it('counts the urgent needs of each organisation', () => {
    mockNeeds = [{ id: 'n1', name: 'Bread', originalName: 'Bread', locationId: 'l1', urgentUntil: Date.now() + 60000 }];
    renderOrganisations();

    expect(screen.getByText('page.organisations.urgent.count')).toBeInTheDocument();
    expect(screen.getByText('page.organisations.urgent.none')).toBeInTheDocument();
  });

  it('says nothing about urgency before the needs arrive', () => {
    mockNeeds = [];
    renderOrganisations();

    expect(screen.queryByText(/page\.organisations\.urgent/)).not.toBeInTheDocument();
  });
});
