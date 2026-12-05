import { describe, expect, it } from "vitest";
import { FACTOR_TABLE, lookupEnergyFactor } from "./factorTable.ts";
import {
  CALORIE_DENSITY_KCAL_PER_100G,
  DAYS_PER_MONTH,
  DAYS_PER_YEAR,
  RER_COEFFICIENT,
  RER_EXPONENT,
  WEIGHT_BOUNDS_KG,
} from "./constants.ts";

// Expected factors are literals copied from spec.md §5 «Published factor table» —
// never read from FACTOR_TABLE itself.
describe("lookupEnergyFactor — spec §5 published factor table", () => {
  it.each([
    ["dog", "under 4 months", undefined, undefined, 3.0],
    ["dog", "4 to under 12 months", undefined, undefined, 2.0],
    ["dog", "adult (12 months or older)", "neutered", "low", 1.2],
    ["dog", "adult (12 months or older)", "neutered", "normal", 1.6],
    ["dog", "adult (12 months or older)", "intact", "normal", 1.8],
    ["dog", "adult (12 months or older)", "intact", "high", 2.0],
    ["cat", "kitten (under 12 months)", undefined, undefined, 2.5],
    ["cat", "adult (12 months or older)", "intact", "low", 1.0],
    ["cat", "adult (12 months or older)", "neutered", "normal", 1.2],
    ["cat", "adult (12 months or older)", "intact", "normal", 1.4],
  ] as const)(
    "%s / %s / %s / %s → %d",
    (species, lifeStage, neutered, activity, expected) => {
      expect(
        lookupEnergyFactor({ species, lifeStage, neutered, activity }),
      ).toBe(expected);
    },
  );

  it.each([
    ["dog", "low", 1.2],
    ["dog", "high", 2.0],
    ["cat", "low", 1.0],
  ] as const)(
    "'any' row: adult %s / %s resolves the same for neutered and intact",
    (species, activity, expected) => {
      const lifeStage = "adult (12 months or older)";
      expect(
        lookupEnergyFactor({
          species,
          lifeStage,
          neutered: "neutered",
          activity,
        }),
      ).toBe(expected);
      expect(
        lookupEnergyFactor({
          species,
          lifeStage,
          neutered: "intact",
          activity,
        }),
      ).toBe(expected);
    },
  );

  it("young pet: factor depends on species + life stage only", () => {
    expect(
      lookupEnergyFactor({
        species: "dog",
        lifeStage: "under 4 months",
        neutered: "intact",
        activity: "high",
      }),
    ).toBe(3.0);
    expect(
      lookupEnergyFactor({
        species: "cat",
        lifeStage: "kitten (under 12 months)",
        neutered: "neutered",
        activity: "low",
      }),
    ).toBe(2.5);
  });

  it.each([
    [
      "cat + high activity",
      {
        species: "cat",
        lifeStage: "adult (12 months or older)",
        neutered: "neutered",
        activity: "high",
      },
    ],
    [
      "cat + 4 to under 12 months",
      { species: "cat", lifeStage: "4 to under 12 months" },
    ],
    ["dog + kitten", { species: "dog", lifeStage: "kitten (under 12 months)" }],
    [
      "adult dog without neutered status for normal activity",
      {
        species: "dog",
        lifeStage: "adult (12 months or older)",
        activity: "normal",
      },
    ],
    [
      "adult dog without activity",
      {
        species: "dog",
        lifeStage: "adult (12 months or older)",
        neutered: "intact",
      },
    ],
  ] as const)("outside the table: %s → undefined", (_name, combination) => {
    expect(lookupEnergyFactor(combination)).toBeUndefined();
  });

  it("holds exactly the 10 published rows, each with a source", () => {
    expect(FACTOR_TABLE).toHaveLength(10);
    for (const row of FACTOR_TABLE) {
      expect(row.source).toMatch(/AAHA 2021|Pet Nutrition Alliance/);
    }
  });
});

describe("reference constants — spec §5", () => {
  it("encodes calorie densities, weight bounds, periods and the RER formula", () => {
    expect(CALORIE_DENSITY_KCAL_PER_100G).toEqual({ dry: 380, wet: 100 });
    expect(WEIGHT_BOUNDS_KG).toEqual({
      cat: { min: 0.3, max: 15 },
      dog: { min: 0.5, max: 90 },
    });
    expect(DAYS_PER_MONTH).toBe(30);
    expect(DAYS_PER_YEAR).toBe(365);
    expect(RER_COEFFICIENT).toBe(70);
    expect(RER_EXPONENT).toBe(0.75);
  });
});
