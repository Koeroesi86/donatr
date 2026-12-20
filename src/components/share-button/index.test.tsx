import React from "react";
import {screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ShareButton from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const setShare = (value?: jest.Mock) => Object.defineProperty(navigator, 'share', { configurable: true, value });

describe('<ShareButton />', () => {
  afterEach(() => setShare(undefined));

  it('hands the page to the share sheet of the browser', async () => {
    const user = userEvent.setup();
    const share = jest.fn().mockResolvedValue(undefined);
    setShare(share);
    renderWithProviders(<ShareButton title="North" />);

    await user.click(screen.getByRole('button', { name: 'page.location.share' }));

    expect(share).toHaveBeenCalledWith({ title: 'North', url: window.location.href });
  });

  it('copies the address where there is no share sheet, and says so', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShareButton title="North" />);

    await user.click(screen.getByRole('button', { name: 'page.location.share' }));

    expect(await screen.findByRole('status')).toHaveTextContent('page.location.share.copied');
    expect(await navigator.clipboard.readText()).toBe(window.location.href);
  });
});
