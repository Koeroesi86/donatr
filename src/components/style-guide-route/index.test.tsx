import React from "react";
import {screen} from "@testing-library/react";
import StyleGuideRoute from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";
import en from "../../providers/translations/en";
import {brandColors} from "../../utils/brand-theme";

describe('<StyleGuideRoute />', () => {
  it('lists every brand colour with its value', () => {
    renderWithProviders(<StyleGuideRoute />);

    Object.entries(brandColors)
      .filter(([name]) => name !== 'white')
      .forEach(([, value]) => expect(screen.getByText(value)).toBeInTheDocument());
  });

  it('has an English text for every message', () => {
    renderWithProviders(<StyleGuideRoute />, { messages: en });

    expect(screen.queryByText(/page\.style-guide|need\.category\./)).not.toBeInTheDocument();
  });
});
