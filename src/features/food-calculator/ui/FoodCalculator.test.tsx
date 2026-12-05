import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FoodCalculator } from "./FoodCalculator.tsx";

const user = () => userEvent.setup();

const choose = async (
  u: ReturnType<typeof userEvent.setup>,
  label: string,
  option: string,
) => u.selectOptions(screen.getByRole("combobox", { name: label }), option);

const calculate = (u: ReturnType<typeof userEvent.setup>) =>
  u.click(screen.getByRole("button", { name: "Calculate" }));

const optionNames = (label: string) =>
  within(screen.getByRole("combobox", { name: label }))
    .getAllByRole("option")
    .map((o) => o.textContent);

describe("FoodCalculator form", () => {
  it("starts with species, ideal weight and food type, all empty", () => {
    render(<FoodCalculator />);
    expect(screen.getByRole("combobox", { name: "Species" })).toHaveValue("");
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).toHaveValue("");
    expect(screen.getByRole("combobox", { name: "Food type" })).toHaveValue("");
    expect(
      screen.queryByRole("combobox", { name: "Life stage" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("combobox", { name: "Neutered status" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("combobox", { name: "Activity level" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).not.toHaveAccessibleDescription();
  });

  it("reports species, weight and food type together on an empty submit (AC-05, AC-05b)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await calculate(u);
    expect(
      screen.getByRole("combobox", { name: "Species" }),
    ).toHaveAccessibleDescription("Choose a species.");
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).toHaveAccessibleDescription(
      "Ideal weight must be a positive number in kg.",
    );
    expect(
      screen.getByRole("combobox", { name: "Food type" }),
    ).toHaveAccessibleDescription("Choose a food type.");
    expect(screen.getByRole("combobox", { name: "Species" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("shows only the missing-species message for a weight without a species (AC-06)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await u.type(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
      "45",
    );
    await calculate(u);
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("Choose a species.")).toBeInTheDocument();
  });

  it("shows the cat range message for 45 kg (AC-06)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await choose(u, "Species", "Cat");
    await u.type(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
      "45",
    );
    await calculate(u);
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).toHaveAccessibleDescription(
      "A cat's ideal weight must be between 0.3 and 15 kg.",
    );
  });

  it("asks a young dog only for life stage, with the current-weight hint (AC-09, AC-03)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await choose(u, "Species", "Dog");
    await choose(u, "Life stage", "under 4 months");
    expect(
      screen.queryByRole("combobox", { name: "Neutered status" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("combobox", { name: "Activity level" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).toHaveAccessibleDescription(
      "Enter your pet's current weight, not its expected adult weight.",
    );
  });

  it("offers an adult cat neutered status and only low/normal activity, with the target-weight hint (AC-10, AC-03)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await choose(u, "Species", "Cat");
    expect(optionNames("Life stage")).toEqual([
      "Choose…",
      "kitten (under 12 months)",
      "adult (12 months or older)",
    ]);
    await choose(u, "Life stage", "adult (12 months or older)");
    expect(optionNames("Neutered status")).toEqual([
      "Choose…",
      "neutered",
      "intact",
    ]);
    expect(optionNames("Activity level")).toEqual(["Choose…", "low", "normal"]);
    expect(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
    ).toHaveAccessibleDescription(
      "If your pet is overweight or underweight, enter its target weight, not its current weight.",
    );
  });

  it("clears a dog's high activity on a switch to cat but keeps adult (AC-10)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await choose(u, "Species", "Dog");
    await choose(u, "Life stage", "adult (12 months or older)");
    await choose(u, "Activity level", "high");
    await choose(u, "Species", "Cat");
    expect(screen.getByRole("combobox", { name: "Life stage" })).toHaveValue(
      "adult (12 months or older)",
    );
    expect(
      screen.getByRole("combobox", { name: "Activity level" }),
    ).toHaveValue("");
  });

  it("keeps normal activity on a switch to cat and clears 4 to under 12 months (AC-10)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await choose(u, "Species", "Dog");
    await choose(u, "Life stage", "adult (12 months or older)");
    await choose(u, "Activity level", "normal");
    await choose(u, "Species", "Cat");
    expect(
      screen.getByRole("combobox", { name: "Activity level" }),
    ).toHaveValue("normal");
    await choose(u, "Species", "Dog");
    await choose(u, "Life stage", "4 to under 12 months");
    await choose(u, "Species", "Cat");
    expect(screen.getByRole("combobox", { name: "Life stage" })).toHaveValue(
      "",
    );
  });

  it("removes only the edited field's message (AC-05)", async () => {
    const u = user();
    render(<FoodCalculator />);
    await calculate(u);
    await u.type(
      screen.getByRole("textbox", { name: "Ideal weight (kg)" }),
      "4",
    );
    expect(
      screen.queryByText("Ideal weight must be a positive number in kg."),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Choose a species.")).toBeInTheDocument();
    expect(screen.getByText("Choose a food type.")).toBeInTheDocument();
  });
});
