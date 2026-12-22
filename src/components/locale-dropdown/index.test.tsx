import type {FC} from "react";
import React, { useState} from "react";
import {render, screen, within} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {IntlProvider} from "react-intl";
import LocaleDropdown from "./index";
import {TranslationsContext} from "../translations-provider";
import type {TranslationsResource} from "../../types";

const english: TranslationsResource = { id: 'en', translations: {} };
const hungarian: TranslationsResource = { id: 'hu-HU', translations: {} };
const german: TranslationsResource = { id: 'de', translations: {} };

// shows which translation the dropdown asked for
const Chosen: FC<{ locale: string; onChoose: (translation: TranslationsResource) => void }> = ({ locale, onChoose }) => {
  const [chosen, setChosen] = useState<TranslationsResource>();

  return (
    <>
      <LocaleDropdown locale={locale} setLocale={(translation) => {
        onChoose(translation);
        setChosen(translation);
      }} />
      <output>{chosen?.id ?? 'none'}</output>
    </>
  );
};

const renderDropdown = (locale: string, translations: TranslationsResource[], setLocale = jest.fn()) => {
  render(
    <IntlProvider locale="en" onError={() => undefined}>
      <TranslationsContext.Provider value={translations}>
        <Chosen locale={locale} onChoose={setLocale} />
      </TranslationsContext.Provider>
    </IntlProvider>
  );

  return setLocale;
};

describe('<LocaleDropdown />', () => {
  describe('selecting the initial translation', () => {
    it('does nothing while the translations are loading', () => {
      renderDropdown('en', []);

      expect(screen.getByRole('status')).toHaveTextContent('none');
    });

    it('uses the translation matching the locale exactly', () => {
      renderDropdown('en', [hungarian, english]);

      expect(screen.getByRole('status')).toHaveTextContent('en');
    });

    it('falls back to a translation of the same language', () => {
      renderDropdown('hu', [english, hungarian]);

      expect(screen.getByRole('status')).toHaveTextContent('hu-HU');
    });

    it('falls back to the first translation for an unknown locale', () => {
      renderDropdown('fr', [english, hungarian]);

      expect(screen.getByRole('status')).toHaveTextContent('en');
    });
  });

  it('shows the flag and code of the current language on a button naming it', () => {
    renderDropdown('hu-HU', [english, hungarian]);

    const button = screen.getByRole('button', { name: 'language.dropdown.label: Magyar, HU' });

    expect(button).toHaveTextContent('HU');
    expect(within(button).getByRole('presentation')).toHaveAttribute('src', 'https://flagcdn.com/hu.svg');
  });

  it('names each language in the menu and marks the current one', async () => {
    const user = userEvent.setup();
    renderDropdown('hu-HU', [english, hungarian]);

    await user.click(screen.getByRole('button'));

    expect(screen.getByRole('menuitem', { name: /English\s*EN/ })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('menuitem', { name: /Magyar\s*HU/ })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByText('Magyar')).toHaveAttribute('lang', 'hu-HU');
  });

  it('lists the available languages sorted and switches to the chosen one', async () => {
    const user = userEvent.setup();
    const setLocale = renderDropdown('en', [hungarian, english, german]);
    setLocale.mockClear();

    await user.click(screen.getByRole('button'));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['DeutschDE', 'EnglishEN', 'MagyarHU']);

    await user.click(screen.getByRole('menuitem', { name: /Deutsch/ }));

    expect(setLocale).toHaveBeenCalledWith(german);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('leaves out a bare language while a regional variant of it is available', async () => {
    const user = userEvent.setup();
    renderDropdown('en-GB', [english, { id: 'en-GB', translations: {} }, hungarian]);

    await user.click(screen.getByRole('button'));

    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['British EnglishEN', 'MagyarHU']);
  });
});
