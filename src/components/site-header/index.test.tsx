import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SiteHeader from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const onMenuClick = jest.fn();
const onToggleMode = jest.fn();

const renderHeader = (route = '/') => renderWithProviders(
  <SiteHeader onMenuClick={onMenuClick} onToggleMode={onToggleMode} localeDropdown={<span>locales</span>} />,
  { route },
);

describe('<SiteHeader />', () => {
  it.each(['needs', 'locations', 'organisations', 'contact', 'about', 'edit'])('links to the %s page', (id) => {
    renderHeader();

    expect(screen.getByRole('link', { name: `page.${id}` })).toHaveAttribute('href', `/${id}`);
  });

  it('marks the current page', () => {
    renderHeader('/needs');

    expect(screen.getByRole('link', { name: 'page.needs' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'page.about' })).not.toHaveAttribute('aria-current');
  });

  it('marks the section of a page below it', () => {
    renderHeader('/locations/l1');

    expect(screen.getByRole('link', { name: 'page.locations' })).toHaveAttribute('aria-current', 'page');
  });

  it('opens the menu and switches the theme', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole('button', { name: 'menu' }));
    await user.click(screen.getByRole('button', { name: 'theme.toggle' }));

    expect(onMenuClick).toHaveBeenCalledTimes(1);
    expect(onToggleMode).toHaveBeenCalledTimes(1);
    expect(screen.getByText('locales')).toBeInTheDocument();
  });
});
