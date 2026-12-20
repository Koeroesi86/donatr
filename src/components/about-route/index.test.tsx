import React from "react";
import {screen} from "@testing-library/react";
import {renderWithProviders} from "../../test/renderWithProviders";
import AboutRoute from "./index";

describe('AboutRoute', () => {
  it('keeps the support link apart from the statement about donations', () => {
    renderWithProviders(<AboutRoute />);

    expect(screen.getByText('page.about.donations')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'page.about.support.title' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'page.about.support.link' }))
      .toHaveAttribute('href', 'https://github.com/sponsors/Koeroesi86');
  });
});
