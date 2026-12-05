import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field } from "./Field.tsx";

describe("Field", () => {
  it("ties a visible label to its control", () => {
    render(
      <Field label="Ideal weight (kg)">
        {(props) => <input {...props} />}
      </Field>,
    );
    expect(screen.getByLabelText("Ideal weight (kg)")).toBeInTheDocument();
  });

  it("has no aria-invalid and no error node without an error", () => {
    render(<Field label="Species">{(props) => <input {...props} />}</Field>);
    const control = screen.getByLabelText("Species");
    expect(control).not.toHaveAttribute("aria-invalid");
    expect(control).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("describes the control with the hint", () => {
    render(
      <Field label="Ideal weight (kg)" hint="Enter the target weight.">
        {(props) => <input {...props} />}
      </Field>,
    );
    expect(
      screen.getByLabelText("Ideal weight (kg)"),
    ).toHaveAccessibleDescription("Enter the target weight.");
  });

  it("links the error to the control and marks it invalid", () => {
    render(
      <Field label="Ideal weight (kg)" error="Must be a positive number in kg.">
        {(props) => <input {...props} />}
      </Field>,
    );
    const control = screen.getByLabelText("Ideal weight (kg)");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAccessibleDescription(
      "Must be a positive number in kg.",
    );
  });

  it("references both hint and error when both are present", () => {
    render(
      <Field label="Weight" hint="Hint text." error="Error text.">
        {(props) => <input {...props} />}
      </Field>,
    );
    expect(screen.getByLabelText("Weight")).toHaveAccessibleDescription(
      "Hint text. Error text.",
    );
  });
});
