import React from "react";
import {screen} from "@testing-library/react";
import {renderWithProviders} from "../../test/renderWithProviders";
import en from "../../providers/translations/en";
import Home from "./index";

describe('Home', () => {
  it('puts the donating path before the maintaining path', () => {
    renderWithProviders(<Home />);

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent))
      .toEqual(['page.home.donate.title', 'page.home.maintain.title']);
  });

  it('explains how organisations, locations and needs relate', () => {
    renderWithProviders(<Home />);

    ['organisation', 'location', 'need'].forEach((id) => {
      expect(screen.getByRole('heading', { name: `page.home.relation.title.${id}` })).toBeInTheDocument();
      expect(screen.getByText(`page.home.relation.intro.${id}`)).toBeInTheDocument();
    });
  });

  it.each(['needs', 'locations', 'organisations'])('links donors to %s', (id) => {
    renderWithProviders(<Home />);

    expect(screen.getByRole('link', { name: new RegExp(`page\\.home\\.donate\\.action\\.${id}`) }))
      .toHaveAttribute('href', `/${id}`);
  });

  it('links maintainers to the contact form and the edit page', () => {
    renderWithProviders(<Home />);

    expect(screen.getByRole('link', { name: 'page.home.maintain.contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'page.home.maintain.edit' })).toHaveAttribute('href', '/edit');
  });

  it('has an english text for every message it shows', () => {
    const { container } = renderWithProviders(<Home />, { messages: en });

    expect(container.textContent).not.toMatch(/page\.home\./);
  });
});
