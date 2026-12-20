import React from "react";
import {screen} from "@testing-library/react";
import SiteFooter from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

describe('<SiteFooter />', () => {
  it('says where donations go and links to the style guide and the code', () => {
    renderWithProviders(<SiteFooter />);

    expect(screen.getByText('page.about.donations')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'page.style-guide' })).toHaveAttribute('href', '/style-guide');
    expect(screen.getByRole('link', { name: 'Github' })).toHaveAttribute('href', 'https://github.com/Koeroesi86/donatr');
  });

  it.each(['needs', 'locations', 'organisations', 'about', 'contact', 'edit'])('links to the %s page', (id) => {
    renderWithProviders(<SiteFooter />);

    expect(screen.getByRole('link', { name: `page.${id}` })).toHaveAttribute('href', `/${id}`);
  });
});
