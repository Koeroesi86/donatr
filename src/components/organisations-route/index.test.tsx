import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OrganisationsRoute from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import {Organisation} from "../../types";

const organisations: Organisation[] = [
  { id: 'o1', name: 'Red Cross' },
  { id: 'o2', name: 'Élelmiszerbank' },
];

jest.mock('../../hooks/useOrganisations', () => ({ __esModule: true, default: () => organisations }));
jest.mock('../../hooks/useLocations', () => ({ __esModule: true, default: () => [] }));

const renderOrganisations = (route = '/organisations') => renderWithProviders(<OrganisationsRoute />, {
  route,
  messages: {
    'input.organisations.search.label': 'Search organisations',
    'input.organisations.search.clear': 'Clear search',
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
});
