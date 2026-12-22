import type {FC} from "react";
import React, { useCallback, useEffect, useMemo, useState} from "react";
import {useRoutes} from "react-router-dom";
import {Box, CssBaseline, Drawer, ThemeProvider, useMediaQuery} from "@mui/material";
import {IntlProvider} from "react-intl";
import type {Translations, TranslationsResource} from "../../types";
import LocaleDropdown from "../locale-dropdown";
import SidebarContents from "../sidebar-contents";
import ApiTokenProvider from "../api-token-provider";
import TranslationsProvider from "../translations-provider";
import {setCookie} from "../../utils/cookies";
import routes from "../../utils/routes";
import {createBrandTheme} from "../../utils/brand-theme";
import en from "../../providers/translations/en";
import SiteHeader from "../site-header";
import SiteFooter from "../site-footer";
import BottomTabs from "../bottom-tabs";

interface AppProps {
  initialLocale: string;
  initialTranslations?: Translations;
  initialMode?: 'dark' | 'light';
}

const getInitialMode = (prefersDarkMode: boolean, storedMode?: 'dark' | 'light'): 'dark'|'light' => {
  if (storedMode === 'dark' || storedMode === 'light') {
    return storedMode;
  }
  return prefersDarkMode ? 'dark' : 'light';
};

const App: FC<AppProps> = ({ initialLocale, initialTranslations = {}, initialMode })  => {
  // Without noSsr the first client render matches the server markup, the preference is applied right after hydrating
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const [mode, setMode] = useState<'dark'|'light'>(getInitialMode(prefersDarkMode, initialMode));
  const theme = useMemo(() => createBrandTheme(mode), [mode]);
  const [messages, setMessages] = useState<Translations>(initialTranslations);
  const [locale, setLocale] = useState(initialLocale);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const routesElement = useRoutes(routes);

  const setTranslation = useCallback((translation: TranslationsResource) => {
    setLocale(translation.id);
    setMessages(translation.translations);
    if (typeof window !== 'undefined') {
      setCookie('language', translation.id, 7);
      document.documentElement.lang = translation.id.split('-')[0];
    }
  }, []);

  useEffect(() => {
    if (initialMode === 'dark' || initialMode === 'light') {return;}
    // the preference is only known in the browser, so it is applied after the server markup was hydrated
    // oxlint-disable-next-line react/set-state-in-effect
    setMode(getInitialMode(prefersDarkMode));
  }, [initialMode, prefersDarkMode]);

  useEffect(() => {
    if (typeof window !== 'undefined') {setCookie('mode', mode, 14);}
  }, [mode]);

  const toggleMode = () => setMode(mode === 'dark' ? 'light' : 'dark');

  return (
    <ThemeProvider theme={theme}>
      <IntlProvider messages={{ ...en, ...messages }} locale={locale} defaultLocale="en">
        <ApiTokenProvider>
          <TranslationsProvider>
            <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
              <Box sx={{ flexGrow: 1 }}>
                <CssBaseline />
                <SiteHeader
                  onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  onToggleMode={toggleMode}
                  localeDropdown={<LocaleDropdown locale={locale} setLocale={setTranslation} />}
                />
                {routesElement}
              </Box>
              <SiteFooter />
              <BottomTabs />
            </Box>
            <Drawer open={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}>
              <SidebarContents
                onClose={() => setIsSidebarOpen(false)}
                toggleThemeMode={toggleMode}
              />
            </Drawer>
          </TranslationsProvider>
        </ApiTokenProvider>
      </IntlProvider>
    </ThemeProvider>
  );
};

export default App;