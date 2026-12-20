import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SidebarContents from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const onClose = jest.fn();
const toggleThemeMode = jest.fn();

const renderSidebar = (route = '/') => renderWithProviders(
  <SidebarContents onClose={onClose} toggleThemeMode={toggleThemeMode} />,
  { route },
);

describe('<SidebarContents />', () => {
  it('marks the current section only', () => {
    renderSidebar('/organisations/o1');

    expect(screen.getByRole('link', { name: 'page.organisations' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'page.home' })).not.toHaveAttribute('aria-current');
  });

  it('switches the theme and closes', async () => {
    const user = userEvent.setup();
    renderSidebar();

    await user.click(screen.getByRole('button', { name: 'theme.toggle' }));
    await user.click(screen.getByRole('button', { name: 'input.close' }));

    expect(toggleThemeMode).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
});
