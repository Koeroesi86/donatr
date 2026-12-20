import React from "react";
import {screen} from "@testing-library/react";
import BottomTabs from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const tab = (name: string) => screen.getByRole('link', { name });

describe('<BottomTabs />', () => {
  it.each([
    ['page.home', '/'],
    ['page.needs', '/needs'],
    ['page.locations', '/locations'],
    ['page.organisations', '/organisations'],
  ])('links to %s', (name, href) => {
    renderWithProviders(<BottomTabs />);

    expect(tab(name)).toHaveAttribute('href', href);
  });

  it('marks the tab of the current section', () => {
    renderWithProviders(<BottomTabs />, { route: '/locations/l1' });

    expect(tab('page.locations')).toHaveAttribute('aria-current', 'page');
    expect(tab('page.home')).not.toHaveAttribute('aria-current');
  });
});
