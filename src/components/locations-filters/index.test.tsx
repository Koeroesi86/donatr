import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LocationsFilters from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

describe('<LocationsFilters />', () => {
  it('shows what is chosen and reports what is picked', async () => {
    const user = userEvent.setup();
    const onSortByNearest = jest.fn();
    const onSortByName = jest.fn();
    const onToggleUrgent = jest.fn();
    const onTermChange = jest.fn();
    renderWithProviders(
      <LocationsFilters
        term=""
        onTermChange={onTermChange}
        order="name"
        onSortByNearest={onSortByNearest}
        onSortByName={onSortByName}
        urgentOnly={false}
        onToggleUrgent={onToggleUrgent}
      />
    );

    expect(screen.getByRole('button', { name: 'input.locations.sort.name' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'input.locations.filter.urgent' })).toHaveAttribute('aria-pressed', 'false');

    await user.click(screen.getByRole('button', { name: 'input.locations.sort.distance' }));
    await user.click(screen.getByRole('button', { name: 'input.locations.sort.name' }));
    await user.click(screen.getByRole('button', { name: 'input.locations.filter.urgent' }));
    await user.type(screen.getByRole('searchbox', { name: 'input.locations.search.label' }), 'a');

    expect(onSortByNearest).toHaveBeenCalledTimes(1);
    expect(onSortByName).toHaveBeenCalledTimes(1);
    expect(onToggleUrgent).toHaveBeenCalledTimes(1);
    expect(onTermChange).toHaveBeenCalledWith('a');
  });
});
