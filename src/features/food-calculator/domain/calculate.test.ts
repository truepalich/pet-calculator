import { describe, expect, it } from "vitest";
import { calculateFoodAmounts, type FoodCalculatorInput } from "./calculate.ts";

const ADULT = "adult (12 months or older)";

const AC01: FoodCalculatorInput = {
  species: "dog",
  lifeStage: ADULT,
  neutered: "neutered",
  activity: "normal",
  foodType: "dry",
  weight: "10",
};

const amounts = (input: FoodCalculatorInput) => {
  const result = calculateFoodAmounts(input);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.value;
};

const errorsOf = (input: FoodCalculatorInput) => {
  const result = calculateFoodAmounts(input);
  if (result.ok) throw new Error("expected errors");
  return result.errors;
};

describe("calculateFoodAmounts — worked examples (spec §5)", () => {
  it("AC-01: adult neutered dog, normal, 10 kg, dry ≈ 165.7 g/day", () => {
    expect(Math.abs(amounts(AC01).dailyGrams - 165.7)).toBeLessThanOrEqual(1);
  });

  it("AC-02: adult neutered cat, normal, 4.5 kg, wet ≈ 259.5 g/day", () => {
    const value = amounts({
      species: "cat",
      lifeStage: ADULT,
      neutered: "neutered",
      activity: "normal",
      foodType: "wet",
      weight: "4.5",
    });
    expect(Math.abs(value.dailyGrams - 259.5)).toBeLessThanOrEqual(1);
    // AAHA anchor: RER(4.5 kg) ≈ 216 kcal → MER 259.5 kcal at 100 kcal/100 g
    expect(Math.abs(value.dailyGrams / 1.2 - 216.3)).toBeLessThanOrEqual(1);
  });

  it("AC-04: totals from the unrounded daily amount ≈ 4,972 g and 60,496 g", () => {
    const value = amounts(AC01);
    expect(Math.abs(value.monthlyGrams - 4972)).toBeLessThanOrEqual(1);
    expect(Math.abs(value.yearlyGrams - 60496)).toBeLessThanOrEqual(1);
    expect(value.monthlyGrams).toBe(value.dailyGrams * 30);
    expect(value.yearlyGrams).toBe(value.dailyGrams * 365);
  });

  it("AC-04: amounts are unrounded (no rounding in the domain)", () => {
    expect(Number.isInteger(amounts(AC01).dailyGrams)).toBe(false);
  });

  it("AC-09: dog under 4 months, 5 kg, dry ≈ 184.8 g/day", () => {
    const value = amounts({
      species: "dog",
      lifeStage: "under 4 months",
      foodType: "dry",
      weight: "5",
    });
    expect(Math.abs(value.dailyGrams - 184.8)).toBeLessThanOrEqual(1);
  });

  it("AC-09: stale neutered/activity on a young pet are ignored", () => {
    const young = amounts({
      species: "dog",
      lifeStage: "under 4 months",
      foodType: "dry",
      weight: "5",
    });
    expect(
      amounts({
        species: "dog",
        lifeStage: "under 4 months",
        neutered: "intact",
        activity: "high",
        foodType: "dry",
        weight: "5",
      }),
    ).toEqual(young);
  });

  it("AC-07: '4,5' and '4.5' give identical amounts", () => {
    const base = {
      species: "cat",
      lifeStage: ADULT,
      neutered: "neutered",
      activity: "normal",
      foodType: "wet",
    } as const;
    expect(amounts({ ...base, weight: "4,5" })).toEqual(
      amounts({ ...base, weight: "4.5" }),
    );
  });
});

describe("calculateFoodAmounts — missing or invalid input (AC-05b, AC-05, AC-06)", () => {
  it("empty form: species, weight and food type reported at once", () => {
    expect(errorsOf({ weight: "" })).toEqual([
      { field: "species", message: "Choose a species." },
      {
        field: "weight",
        message: "Ideal weight must be a positive number in kg.",
      },
      { field: "foodType", message: "Choose a food type." },
    ]);
  });

  it("species chosen, life stage missing → life stage reported", () => {
    expect(errorsOf({ species: "cat", foodType: "dry", weight: "4" })).toEqual([
      { field: "lifeStage", message: "Choose a life stage." },
    ]);
  });

  it("adult dog with neutered status and activity unset → both reported", () => {
    expect(
      errorsOf({
        species: "dog",
        lifeStage: ADULT,
        foodType: "dry",
        weight: "10",
      }),
    ).toEqual([
      { field: "neutered", message: "Choose a neutered status." },
      { field: "activity", message: "Choose an activity level." },
    ]);
  });

  it("young pet: neutered status and activity are never reported", () => {
    const result = calculateFoodAmounts({
      species: "cat",
      lifeStage: "kitten (under 12 months)",
      weight: "",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    const fields = result.errors.map((e) => e.field);
    expect(fields).not.toContain("neutered");
    expect(fields).not.toContain("activity");
    expect(fields).toEqual(["weight", "foodType"]);
  });

  it("no species + '45' → only the species message, no range message", () => {
    expect(errorsOf({ foodType: "dry", weight: "45" })).toEqual([
      { field: "species", message: "Choose a species." },
    ]);
  });

  it("cat + 45 kg → cat range message", () => {
    expect(
      errorsOf({
        species: "cat",
        lifeStage: ADULT,
        neutered: "intact",
        activity: "low",
        foodType: "wet",
        weight: "45",
      }),
    ).toEqual([
      {
        field: "weight",
        message: "A cat's ideal weight must be between 0.3 and 15 kg.",
      },
    ]);
  });

  it("a cleared dependent choice (cat + high) is reported as missing", () => {
    expect(
      errorsOf({
        species: "cat",
        lifeStage: ADULT,
        neutered: "intact",
        activity: "high",
        foodType: "wet",
        weight: "4",
      }),
    ).toEqual([{ field: "activity", message: "Choose an activity level." }]);
  });
});
