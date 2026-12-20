import React from "react";
import {render} from "@testing-library/react";
import {ThemeProvider} from "@mui/material";
import ThemeModeIcon from "./index";
import {createBrandTheme} from "../../utils/brand-theme";

const renderIcon = (mode: 'light' | 'dark') => render(
  <ThemeProvider theme={createBrandTheme(mode)}>
    <ThemeModeIcon />
  </ThemeProvider>
).container.querySelector('svg');

describe('<ThemeModeIcon />', () => {
  it('offers the moon on light pages', () => {
    expect(renderIcon('light')).toHaveAttribute('data-icon', 'moon');
  });

  it('offers the sun on dark pages', () => {
    expect(renderIcon('dark')).toHaveAttribute('data-icon', 'sun');
  });

  it('is hidden from screen readers, as the toggle has its own name', () => {
    expect(renderIcon('light')).toHaveAttribute('aria-hidden', 'true');
  });
});
