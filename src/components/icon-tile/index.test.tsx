import React from "react";
import {render, screen} from "@testing-library/react";
import IconTile from "./index";

describe('<IconTile />', () => {
  it('shows the icon it holds', () => {
    render(<IconTile><span>icon</span></IconTile>);

    expect(screen.getByText('icon')).toBeInTheDocument();
  });
});
