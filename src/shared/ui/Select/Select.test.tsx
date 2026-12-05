import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./Select.tsx";

const options = [
  { value: "dog", label: "Dog" },
  { value: "cat", label: "Cat" },
];

function renderSelect(value: string, onChange = vi.fn()) {
  render(
    <label>
      Species
      <Select value={value} options={options} onChange={onChange} />
    </label>,
  );
  return onChange;
}

describe("Select", () => {
  it("starts on the empty Choose… placeholder", () => {
    renderSelect("");
    const select = screen.getByRole("combobox", { name: "Species" });
    expect(select).toHaveValue("");
    expect(screen.getByRole("option", { name: "Choose…" })).toHaveProperty(
      "selected",
      true,
    );
  });

  it("renders the given options and reports the chosen value", async () => {
    const onChange = renderSelect("");
    expect(screen.getByRole("option", { name: "Dog" })).toBeInTheDocument();
    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Species" }),
      "Cat",
    );
    expect(onChange).toHaveBeenCalledWith("cat");
  });

  it("shows the selected option", () => {
    renderSelect("dog");
    expect(screen.getByRole("combobox", { name: "Species" })).toHaveValue(
      "dog",
    );
  });

  it("falls back to the placeholder when the value is not offered", () => {
    renderSelect("hamster");
    expect(screen.getByRole("combobox", { name: "Species" })).toHaveValue("");
  });
});
