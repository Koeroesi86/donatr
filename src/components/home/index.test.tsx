import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {Route, Routes, useLocation} from "react-router-dom";
import {renderWithProviders} from "../../test/renderWithProviders";
import en from "../../providers/translations/en";
import Home from "./index";

const Location = () => <p>{useLocation().search}</p>;

const mockResources: Record<string, object[]> = {};

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: (resource: string) => mockClients[resource],
}));

// the same client on every render, as the real hook memoizes it
const mockClients: Record<string, object> = Object.fromEntries(['needs', 'locations', 'organisations'].map(
  (resource) => [resource, { all: async () => mockResources[resource] }],
));

describe('Home', () => {
  beforeEach(() => {
    Object.assign(mockResources, { needs: [], locations: [], organisations: [] });
  });

  it('shows the urgent needs with where they are wanted', async () => {
    Object.assign(mockResources, {
      needs: [
        { id: 'n1', locationId: 'l1', name: 'Blankets', urgentUntil: Date.now() + 60000 },
        { id: 'n2', locationId: 'l1', name: 'Bread' },
      ],
      locations: [{ id: 'l1', organisationId: 'o1', name: 'North' }],
      organisations: [{ id: 'o1', name: 'Red Cross' }],
    });
    renderWithProviders(<Home />);

    expect(await screen.findByRole('link', { name: /Blankets.*Red Cross, North/ })).toHaveAttribute('href', '/locations/l1');
    expect(screen.queryByText('Bread')).not.toBeInTheDocument();
  });

  it('searches the needs for what the donor can give', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Routes><Route path="/" element={<Home />} /><Route path="/needs" element={<Location />} /></Routes>);

    await user.type(screen.getByRole('searchbox'), 'warm socks{Enter}');

    expect(screen.getByText('?s=warm+socks')).toBeInTheDocument();
  });

  it.each(['food', 'medical'])('links to the %s needs', (category) => {
    renderWithProviders(<Home />);

    expect(screen.getByRole('link', { name: new RegExp(`need\\.category\\.${category}`) }))
      .toHaveAttribute('href', `/needs?category=${category}`);
  });

  it('puts the donating path before the maintaining path', () => {
    renderWithProviders(<Home />);

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent))
      .toEqual(['page.home.help.title', 'page.home.relation.heading', 'page.home.collect.title']);
  });

  it('explains how organisations, locations and needs relate', () => {
    renderWithProviders(<Home />);

    for (const id of ['organisation', 'location', 'need']) {
      expect(screen.getByRole('heading', { name: `page.home.relation.title.${id}` })).toBeInTheDocument();
      expect(screen.getByText(`page.home.relation.intro.${id}`)).toBeInTheDocument();
    }
  });

  it.each(['locations', 'organisations', 'full', 'translations'])('explains the %s access', (id) => {
    renderWithProviders(<Home />);

    expect(screen.getByRole('heading', { name: `page.home.edit.title.${id}` })).toBeInTheDocument();
    expect(screen.getByText(`page.home.edit.intro.${id}`)).toBeInTheDocument();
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
