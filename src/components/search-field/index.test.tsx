import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SearchField from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

describe('<SearchField />', () => {
  it('reports what is typed, and nothing once cleared', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderWithProviders(<SearchField label="Find" value="a" onChange={onChange} />);

    await user.type(screen.getByRole('searchbox', { name: 'Find' }), 'b');
    await user.click(screen.getByRole('button', { name: 'input.search.clear' }));

    expect(onChange.mock.calls).toEqual([['ab'], ['']]);
  });
});
