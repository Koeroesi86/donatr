import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LocationSheet from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const location = { id: 'l1', organisationId: 'o1', name: 'Alpha Street', location: { lat: 47, lng: 19, text: 'Budapest' } };
const onClose = jest.fn();

describe('<LocationSheet />', () => {
  it('leads to the location and to directions', () => {
    renderWithProviders(<LocationSheet location={location} organisationName="Acorn Help" needs={[]} onClose={onClose} />);

    expect(screen.getByRole('link', { name: 'Alpha Street' })).toHaveAttribute('href', '/locations/l1');
    expect(screen.getByRole('link', { name: 'page.location.directions' }))
      .toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&destination=47,19');
    expect(screen.getByText('Acorn Help')).toBeInTheDocument();
  });

  it('can be closed', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LocationSheet location={location} needs={[]} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'input.close' }));

    expect(onClose).toHaveBeenCalled();
  });
});
