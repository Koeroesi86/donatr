import React from "react";
import {act, screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditTranslations from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import type {TranslationsResource} from "../../types";

const mockApi = { all: jest.fn(), one: jest.fn(), update: jest.fn() };

jest.mock('../../hooks/useApiClient', () => ({
  __esModule: true,
  default: () => mockApi,
}));
jest.mock('../create-translation-form', () => ({
  __esModule: true,
  default: ({ existingIds, fallback, onSubmit }: { existingIds: string[]; fallback: object; onSubmit: (t: TranslationsResource) => void }) => (
    <button onClick={() => onSubmit({ id: 'de-DE', translations: { 'site.name': 'Hilfe' } })}>
      create beside {existingIds.join(',')} from {Object.keys(fallback).join(',')}
    </button>
  ),
}));

const english: TranslationsResource = { id: 'en', translations: { 'site.name': 'Donatr', 'page.title': 'Needs' } };
const hungarian: TranslationsResource = { id: 'hu-HU', translations: { 'site.name': 'Segítsünk', 'page.title': 'Szükségek' } };

describe('<EditTranslations />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockApi.one.mockReset().mockResolvedValue(english);
    mockApi.all.mockReset().mockResolvedValue([english, hungarian]);
    mockApi.update.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => jest.useRealTimers());

  const setup = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

  it('waits for the english texts', async () => {
    renderWithProviders(<EditTranslations />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(await screen.findByText('create beside en,hu-HU from site.name,page.title')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('lists the keys of every language but english, helped by the english text', async () => {
    renderWithProviders(<EditTranslations />);

    expect(await screen.findAllByLabelText('page.title')).toHaveLength(1);
    expect(screen.getAllByText('Needs')).toHaveLength(1);
    expect(screen.getByAltText('hu flag')).toBeInTheDocument();
    expect(screen.queryByAltText('en flag')).not.toBeInTheDocument();
  });

  it('saves a text once the translator stopped typing, then reloads', async () => {
    const user = setup();
    renderWithProviders(<EditTranslations />);
    const hungarianField = await screen.findByLabelText('site.name');

    await user.type(hungarianField, '!');
    expect(mockApi.update).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTimeAsync(500));

    await waitFor(() => expect(mockApi.update).toHaveBeenCalledTimes(1));
    expect(mockApi.update).toHaveBeenCalledWith({ id: 'hu-HU', translations: { ...hungarian.translations, 'site.name': 'Segítsünk!' } });
    await waitFor(() => expect(mockApi.all).toHaveBeenCalledTimes(2));
  });

  it('saves a new language and reloads', async () => {
    const user = setup();
    renderWithProviders(<EditTranslations />);

    await user.click(await screen.findByText(/create beside/));

    expect(mockApi.update).toHaveBeenCalledWith({ id: 'de-DE', translations: { 'site.name': 'Hilfe' } });
    await waitFor(() => expect(mockApi.all).toHaveBeenCalledTimes(2));
  });
});
