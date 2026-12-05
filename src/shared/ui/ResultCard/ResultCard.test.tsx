import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ResultCard } from "./ResultCard.tsx";

describe("ResultCard", () => {
  it("renders an empty polite status region when there is no result", () => {
    render(<ResultCard />);
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toBeEmptyDOMElement();
  });

  it("shows each labelled value with its note", () => {
    render(
      <ResultCard
        items={[
          { label: "Daily food amount", value: "166 g" },
          { label: "Monthly total", value: "5.0 kg", note: "30 days" },
        ]}
      />,
    );
    const region = screen.getByRole("status");
    const terms = within(region).getAllByRole("term");
    const values = within(region).getAllByRole("definition");
    expect(terms.map((t) => t.textContent)).toEqual([
      "Daily food amount",
      "Monthly total",
    ]);
    expect(values[0]).toHaveTextContent("166 g");
    expect(values[1]).toHaveTextContent("5.0 kg");
    expect(values[1]).toHaveTextContent("30 days");
  });

  it("stays empty for an empty items list", () => {
    render(<ResultCard items={[]} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});
