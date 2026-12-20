import {createBrandTheme} from "./brand-theme";

describe('createBrandTheme', () => {
  it.each(['light', 'dark'] as const)('has text colours in %s mode', (mode) => {
    expect(createBrandTheme(mode).palette.text).toEqual(expect.objectContaining({
      primary: expect.any(String),
      secondary: expect.any(String),
    }));
  });
});
