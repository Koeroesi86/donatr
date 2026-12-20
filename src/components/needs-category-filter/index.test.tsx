import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NeedsCategoryFilter from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const needs = [
  { id: 'n1', name: 'Bread', originalName: 'Bread', locationId: 'l1', category: 'food' as const },
  { id: 'n2', name: 'Blankets', originalName: 'Blankets', locationId: 'l1' },
];

describe('<NeedsCategoryFilter />', () => {
  it('counts the needs of each category and marks the chosen one', () => {
    renderWithProviders(<NeedsCategoryFilter needs={needs} selected="food" onSelect={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'input.needs.category.all 2' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'need.category.food 1' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'need.category.medical 0' })).toBeInTheDocument();
  });

  it('reports the choice, with nothing standing for all categories', async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();
    renderWithProviders(<NeedsCategoryFilter needs={needs} onSelect={onSelect} />);

    await user.click(screen.getByRole('button', { name: 'need.category.food 1' }));
    await user.click(screen.getByRole('button', { name: 'input.needs.category.all 2' }));

    expect(onSelect.mock.calls).toEqual([['food'], [undefined]]);
  });
});
