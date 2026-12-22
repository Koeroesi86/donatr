import type { PaletteMode, Theme} from "@mui/material";
import {createTheme} from "@mui/material";
import {alpha} from "@mui/material/styles";

export const brandColors = {
  deep: '#08403C',
  teal: '#0F766E',
  tealLight: '#2DA89C',
  mint: '#5EC2B5',
  pale: '#99DDD3',
  coral: '#FF6B5E',
  coralText: '#A82A20',
  ink: '#1F2933',
  muted: '#52606D',
  line: '#DCE8E6',
  mist: '#F5FAF9',
  white: '#FFFFFF',
} as const;

/** a proper noun, so it is not translated: translations stored for a site would override it */
export const brandName = 'donatr';

const brandFont = "'Nunito Variable', system-ui, sans-serif";

/** copied from the fontsource package by the build, below the public url */
export const brandFontPath = 'static/fonts/nunito/index.css';

/** the subsets the pages need, preloaded so the text does not visibly swap from the fallback font */
export const brandFontFiles = ['latin', 'latin-ext'].map((subset) => `static/fonts/nunito/files/nunito-${subset}-wght-normal.woff2`);

const primaryByMode: Record<PaletteMode, string> = {
  light: brandColors.teal,
  dark: brandColors.tealLight,
};

// an undefined `text` would replace the defaults of the mode, hence the empty override
const textByMode: Record<PaletteMode, { primary?: string; secondary?: string }> = {
  light: {primary: brandColors.ink, secondary: brandColors.muted},
  dark: {},
};

const dividerByMode: Record<PaletteMode, string> = {
  light: brandColors.line,
  dark: '#1E5550',
};

const backgroundByMode: Record<PaletteMode, { default: string; paper: string }> = {
  light: {default: brandColors.mist, paper: brandColors.white},
  dark: {default: '#081F1E', paper: '#0F302E'},
};

/** The coral tint of whatever is urgent */
export const urgentSx = {
  bgcolor: alpha(brandColors.coral, 0.16),
  color: (theme: Theme) => theme.palette.mode === 'dark' ? brandColors.coral : brandColors.coralText,
};

export const createBrandTheme = (mode: PaletteMode) => createTheme({
  palette: {
    mode,
    primary: {main: primaryByMode[mode]},
    secondary: {main: brandColors.coral, contrastText: brandColors.ink},
    background: backgroundByMode[mode],
    text: textByMode[mode],
    divider: dividerByMode[mode],
  },
  typography: {
    fontFamily: brandFont,
    h1: {fontWeight: 800},
    h2: {fontWeight: 800},
    h3: {fontWeight: 800},
    h4: {fontWeight: 800},
    h5: {fontWeight: 700},
    h6: {fontWeight: 700},
    button: {fontWeight: 800, textTransform: 'none'},
  },
  components: {
    MuiButton: {styleOverrides: {root: {borderRadius: 999}}},
    MuiCard: {styleOverrides: {root: {borderRadius: 16}}},
  },
});
