import React from "react";
import {render} from "@testing-library/react";
import ServerCssRemover from "./index";

describe('ServerCssRemover', () => {
  afterEach(() => {
    document.head.innerHTML = '';
  });

  it('removes the server css after mounting', () => {
    document.head.innerHTML = '<style id="server-css"></style><style id="other"></style>';

    render(<ServerCssRemover />);

    expect(document.querySelector('#server-css')).toBeNull();
    expect(document.querySelector('#other')).not.toBeNull();
  });

  it('does nothing without server css', () => {
    document.head.innerHTML = '<style id="other"></style>';

    render(<ServerCssRemover />);

    expect(document.head.innerHTML).toBe('<style id="other"></style>');
  });
});
