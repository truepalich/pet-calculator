import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Disclaimer } from "./Disclaimer.tsx";

describe("Disclaimer", () => {
  it("shows the product-wide sentence without children", () => {
    render(<Disclaimer />);
    expect(
      screen.getByText(/indicative.*not veterinary advice/i),
    ).toBeInTheDocument();
  });

  it("shows feature-specific children alongside the product sentence", () => {
    render(
      <Disclaimer>
        <p>Energy factors: Example source.</p>
      </Disclaimer>,
    );
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent(/not veterinary advice/i);
    expect(note).toHaveTextContent("Energy factors: Example source.");
  });
});
