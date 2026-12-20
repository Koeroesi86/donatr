import React, {FC, useCallback, useContext, useEffect, useState} from "react";
import {Box, Button, Menu, MenuItem, Tooltip} from "@mui/material";
import {useIntl} from "react-intl";
import getCountryCode from "../../utils/getCountryCode";
import getLanguageName from "../../utils/get-language-name";
import CountryFlag from "../country-flag";
import {TranslationsContext} from "../translations-provider";
import {TranslationsResource} from "../../types";

const getLanguageCode = (locale: string): string => locale.split('-')[0].toUpperCase();

interface LocaleDropdownProps {
  locale: string;
  setLocale: (translation: TranslationsResource) => void;
}

const LocaleDropdown: FC<LocaleDropdownProps> = ({ locale, setLocale }) => {
  const intl = useIntl();
  const translations = useContext(TranslationsContext);
  const [anchorElement, setAnchorElement] = useState<Element | null>(null);
  const open = Boolean(anchorElement);
  const handleClick = useCallback((event: React.SyntheticEvent) => {
    setAnchorElement(event.currentTarget);
  }, []);
  const handleClose = useCallback(() => {
    setAnchorElement(null);
  }, []);
  useEffect(() => {
    if (translations.length === 0) {
      return;
    }

    let current = translations.find((t) => t.id === locale);
    if (current) {
      setLocale(current);
      return;
    }
    
    current = translations.find((t) => t.id.startsWith(locale));
    if (current) {
      setLocale(current);
      return;
    }

    setLocale(translations[0]);
  }, [locale, setLocale, translations]);
  const localeIds = translations.map((t) => t.id);
  const buttonLabel = `${intl.formatMessage({ id: 'language.dropdown.label' })}: ${getLanguageName(locale, localeIds)} (${getLanguageCode(locale)})`;
  return (
    <>
      <Tooltip title={buttonLabel}>
        <Button
          onClick={handleClick}
          color="inherit"
          size="small"
          startIcon={<CountryFlag code={getCountryCode(locale)} width="30" alt="" />}
          sx={{ ml: { md: 2 }, flexShrink: 0 }}
          aria-controls={open ? 'locales-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
        >
          {getLanguageCode(locale)}
        </Button>
      </Tooltip>
      <Menu
        id="locales-menu"
        anchorEl={anchorElement}
        open={open}
        onClose={handleClose}
      >
        {[...translations].sort((a, b) => a.id.localeCompare(b.id)).map((t) => (
          <MenuItem
            key={`locale-${t.id}`}
            value={t.id}
            selected={t.id === locale}
            aria-current={t.id === locale ? 'true' : undefined}
            sx={{ py: 2 }}
            onClick={() => {
              setLocale(t);
              handleClose();
            }}
          >
            <CountryFlag code={getCountryCode(t.id)} width="30" alt="" />
            <Box component="span" lang={t.id} sx={{ px: 1, flexGrow: 1 }}>{getLanguageName(t.id, localeIds)}</Box>
            <Box component="span" sx={{ pl: 1, color: 'text.secondary' }}>{getLanguageCode(t.id)}</Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default LocaleDropdown;
