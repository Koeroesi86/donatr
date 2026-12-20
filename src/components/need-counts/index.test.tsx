import React from "react";
import {screen} from "@testing-library/react";
import NeedCounts from "./index";
import {renderWithProviders} from "../../test/renderWithProviders";

const urgent = { id: 'n1', name: 'Bread', originalName: 'Bread', locationId: 'l1', urgentUntil: Date.now() + 60000 };

describe('<NeedCounts />', () => {
  it('counts the needs and the urgent ones', () => {
    renderWithProviders(<NeedCounts needs={[urgent]} />);

    expect(screen.getByText('page.locations.needs.count')).toBeInTheDocument();
    expect(screen.getByText('page.locations.urgent.count')).toBeInTheDocument();
  });

  it('renders nothing without needs', () => {
    const { container } = renderWithProviders(<NeedCounts needs={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
