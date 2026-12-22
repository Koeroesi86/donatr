import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditAccessForm from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {Access, OrganisationResource} from "../../types";

const mockLocations = [
  { id: 'l1', organisationId: 'o1', name: 'North' },
  { id: 'l2', organisationId: 'o1', name: 'South' },
  { id: 'l3', organisationId: 'o2', name: 'East' },
];

jest.mock('../../hooks/useLocations', () => ({
  __esModule: true,
  default: () => mockLocations,
}));

const organisations: OrganisationResource[] = [{ id: 'o1', name: 'Red Cross' }, { id: 'o2', name: 'Food Bank' }];

describe('<EditAccessForm />', () => {
  const onChange = jest.fn();

  beforeEach(() => onChange.mockReset());

  const render = (access: Access) => renderWithProviders(<EditAccessForm access={access} organisations={organisations} onChange={onChange} />);

  it('changes the code', async () => {
    const access: Access = { id: 'a1', code: 'abc', all: true };
    render(access);

    await userEvent.type(screen.getByLabelText('input.access.code'), 'd');

    expect(onChange).toHaveBeenLastCalledWith({ ...access, code: 'abcd' });
  });

  it('grants everything, dropping the narrower grants', async () => {
    render({ id: 'a1', code: 'abc', translations: true, locationIds: ['l1'] });

    await userEvent.click(screen.getByRole('checkbox', { name: 'input.access.all.checkbox' }));

    expect(onChange).toHaveBeenCalledWith({ id: 'a1', code: 'abc', translations: true, all: true });
  });

  it('does nothing when unchecking everything, as something narrower has to be picked instead', async () => {
    render({ id: 'a1', code: 'abc', all: true });
    const all = screen.getByRole('checkbox', { name: 'input.access.all.checkbox' });
    expect(all).toBeChecked();

    await userEvent.click(all);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('toggles the translations flag', async () => {
    const access: Access = { id: 'a1', code: 'abc', all: true };
    render(access);

    await userEvent.click(screen.getByRole('checkbox', { name: 'input.access.translations.checkbox' }));

    expect(onChange).toHaveBeenCalledWith({ ...access, translations: true });
  });

  it('grants organisations, keeping the ones granted already', async () => {
    render({ id: 'a1', code: 'abc', translations: false, organisationIds: ['o1'] });
    expect(screen.getByRole('checkbox', { name: 'Red Cross' })).toBeChecked();

    await userEvent.click(screen.getByRole('checkbox', { name: 'Food Bank' }));

    expect(onChange).toHaveBeenCalledWith({ id: 'a1', code: 'abc', translations: false, organisationIds: ['o1', 'o2'] });
  });

  it('revokes an organisation', async () => {
    render({ id: 'a1', code: 'abc', translations: false, organisationIds: ['o1', 'o2'] });

    await userEvent.click(screen.getByRole('checkbox', { name: 'Red Cross' }));

    expect(onChange).toHaveBeenCalledWith({ id: 'a1', code: 'abc', translations: false, organisationIds: ['o2'] });
  });

  it('grants a single location of an organisation', async () => {
    render({ id: 'a1', code: 'abc', translations: false, locationIds: ['l3'] });
    expect(screen.getByRole('checkbox', { name: 'East' })).toBeChecked();

    await userEvent.click(screen.getByRole('checkbox', { name: 'North' }));

    expect(onChange).toHaveBeenCalledWith({ id: 'a1', code: 'abc', translations: false, locationIds: ['l3', 'l1'] });
  });

  it('revokes a location without touching the given access', async () => {
    const access: Access = { id: 'a1', code: 'abc', translations: false, locationIds: ['l1', 'l2'] };
    render(access);

    await userEvent.click(screen.getByRole('checkbox', { name: 'North' }));

    expect(onChange).toHaveBeenCalledWith({ ...access, locationIds: ['l2'] });
    expect(access).toEqual({ id: 'a1', code: 'abc', translations: false, locationIds: ['l1', 'l2'] });
  });

  it('marks the locations of a granted organisation as partly granted', () => {
    render({ id: 'a1', code: 'abc', translations: false, organisationIds: ['o1'] });

    expect(screen.getByRole('checkbox', { name: 'North' })).toHaveAttribute('data-indeterminate', 'true');
    expect(screen.getByRole('checkbox', { name: 'East' })).toHaveAttribute('data-indeterminate', 'false');
  });
});
