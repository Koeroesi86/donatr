import React from "react";
import {Route, Routes} from "react-router-dom";
import {screen, waitFor} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AccessBanner from "./index";
import EditRouteLogin from "../edit-route-login";
import {renderWithProviders} from "../../test/renderWithProviders";
import useApiToken from "../../hooks/useApiToken";

const Token = () => <div data-testid="token">{useApiToken().getToken()}</div>;

describe('<AccessBanner />', () => {
  it('signs out and forgets the token', async () => {
    renderWithProviders(
      <>
        <Token />
        <Routes>
          <Route path="/edit/:code" element={<AccessBanner access={{ id: '1', code: 'secret', all: true }} />} />
          <Route path="/edit" element={<EditRouteLogin />} />
        </Routes>
      </>,
      { route: '/edit/secret', token: 'signed-in' },
    );

    await userEvent.click(screen.getByRole('button', { name: 'page.edit.sign-out' }));

    expect(screen.getByLabelText('input.edit.login.code')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('token')).toBeEmptyDOMElement());
  });
});
