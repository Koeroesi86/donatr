import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CreateTranslationForm from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const fallback = { 'site.name': 'Donatr', 'page.title': 'Needs' };

describe('<CreateTranslationForm />', () => {
  it('asks for every key of the fallback, showing its text as help', () => {
    renderWithProviders(<CreateTranslationForm fallback={fallback} existingIds={[]} onSubmit={jest.fn()} />);

    expect(screen.getAllByRole('textbox')).toHaveLength(2);
    expect(screen.getByLabelText('page.title')).toHaveValue('');
    expect(screen.getByText('Needs')).toBeInTheDocument();
    expect(screen.getByText('Donatr')).toBeInTheDocument();
  });

  it('can be submitted only once every text is filled', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateTranslationForm fallback={fallback} existingIds={[]} onSubmit={jest.fn()} />);
    const submit = screen.getByRole('button', { name: 'input.new.translation.submit' });
    expect(submit).toBeDisabled();

    await user.type(screen.getByLabelText('site.name'), 'Segítsünk');
    expect(submit).toBeDisabled();

    await user.type(screen.getByLabelText('page.title'), 'Szükségek');
    expect(submit).toBeEnabled();
  });

  it('submits the picked language with its texts', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    renderWithProviders(<CreateTranslationForm fallback={fallback} existingIds={[]} onSubmit={onSubmit} />);

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByTitle('hu-HU'));
    await user.type(screen.getByLabelText('site.name'), 'Segítsünk');
    await user.type(screen.getByLabelText('page.title'), 'Szükségek');
    await user.click(screen.getByRole('button', { name: 'input.new.translation.submit' }));

    expect(onSubmit).toHaveBeenCalledWith({ id: 'hu-HU', translations: { 'site.name': 'Segítsünk', 'page.title': 'Szükségek' } });
  });

  it('does not offer the languages that already exist', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateTranslationForm fallback={fallback} existingIds={['hu-HU']} onSubmit={jest.fn()} />);

    await user.click(screen.getByRole('combobox'));

    expect(screen.getByTitle('hu')).toBeInTheDocument();
    expect(screen.queryByTitle('hu-HU')).not.toBeInTheDocument();
  });
});
