import {createTheme, PaletteMode} from "@mui/material";

export const brandColors = {
  teal: '#0F766E',
  tealLight: '#2DA89C',
  coral: '#FF6B5E',
  white: '#FFFFFF',
} as const;

const primaryByMode: Record<PaletteMode, string> = {
  light: brandColors.teal,
  dark: brandColors.tealLight,
};

export const createBrandTheme = (mode: PaletteMode) => createTheme({
  palette: {
    mode,
    primary: {main: primaryByMode[mode]},
    secondary: {main: brandColors.coral},
  },
});
