import React from "react";
import {screen} from "@testing-library/react";
import {renderWithProviders} from "../../test/renderWithProviders";
import ContactRoute from "./index";

describe('<ContactRoute />', () => {
  it('embeds the form of the current language', () => {
    renderWithProviders(<ContactRoute />, { messages: { 'page.contact.iframe': 'https://example.com/form' } });

    expect(screen.getByTitle('page.contact')).toHaveAttribute('src', 'https://example.com/form');
  });

  it('leads people with an access code to the editor', () => {
    renderWithProviders(<ContactRoute />);

    expect(screen.getByRole('link', { name: 'page.home.maintain.edit' })).toHaveAttribute('href', '/edit');
  });
});
