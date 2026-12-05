import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "./NumberInput.tsx";

function Controlled({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <label>
      Weight
      <NumberInput
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange?.(v);
        }}
      />
    </label>
  );
}

describe("NumberInput", () => {
  it("is a decimal text box, not a number input", () => {
    render(<Controlled />);
    const input = screen.getByRole("textbox", { name: "Weight" });
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("inputmode", "decimal");
  });

  it("passes typed text through verbatim", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Weight" });
    await userEvent.type(input, "4,5");
    expect(input).toHaveValue("4,5");
    expect(onChange).toHaveBeenLastCalledWith("4,5");
    await userEvent.clear(input);
    await userEvent.type(input, "1e1");
    expect(input).toHaveValue("1e1");
  });
});
