import { describe, expect, it } from "vitest";
import { normaliseChoices, offeredOptions } from "./options.ts";
import { lookupEnergyFactor } from "./factorTable.ts";

const ADULT = "adult (12 months or older)";

describe("offeredOptions", () => {
  it("page opens: species and food types offered, nothing dependent", () => {
    const o = offeredOptions({});
    expect(o.species).toEqual(expect.arrayContaining(["cat", "dog"]));
    expect(o.species).toHaveLength(2);
    expect(o.foodTypes).toEqual(expect.arrayContaining(["dry", "wet"]));
    expect(o.foodTypes).toHaveLength(2);
    expect(o.lifeStages).toEqual([]);
    expect(o.neuteredStatuses).toEqual([]);
    expect(o.activityLevels).toEqual([]);
    expect(o.youngPet).toBe(false);
  });

  it("dog offers its 3 life stages, cat its 2", () => {
    expect(offeredOptions({ species: "dog" }).lifeStages).toEqual([
      "under 4 months",
      "4 to under 12 months",
      ADULT,
    ]);
    expect(offeredOptions({ species: "cat" }).lifeStages).toEqual([
      "kitten (under 12 months)",
      ADULT,
    ]);
  });

  it.each([
    ["dog", "under 4 months"],
    ["dog", "4 to under 12 months"],
    ["cat", "kitten (under 12 months)"],
  ] as const)(
    "young pet %s / %s: no neutered status or activity (AC-09)",
    (species, lifeStage) => {
      const o = offeredOptions({ species, lifeStage });
      expect(o.youngPet).toBe(true);
      expect(o.neuteredStatuses).toEqual([]);
      expect(o.activityLevels).toEqual([]);
    },
  );

  it("adult dog: neutered/intact and low/normal/high", () => {
    const o = offeredOptions({ species: "dog", lifeStage: ADULT });
    expect(o.youngPet).toBe(false);
    expect(o.neuteredStatuses).toEqual(["neutered", "intact"]);
    expect(o.activityLevels).toEqual(["low", "normal", "high"]);
  });

  it("adult cat: only low and normal activity (AC-10)", () => {
    const o = offeredOptions({ species: "cat", lifeStage: ADULT });
    expect(o.neuteredStatuses).toEqual(["neutered", "intact"]);
    expect(o.activityLevels).toEqual(["low", "normal"]);
  });

  it("a life stage not offered for the species offers nothing dependent", () => {
    const o = offeredOptions({
      species: "cat",
      lifeStage: "4 to under 12 months",
    });
    expect(o.neuteredStatuses).toEqual([]);
    expect(o.activityLevels).toEqual([]);
    expect(o.youngPet).toBe(false);
  });
});

describe("normaliseChoices — dependent choices (AC-10)", () => {
  it("dog high → cat clears activity, keeps the rest", () => {
    expect(
      normaliseChoices({
        species: "cat",
        lifeStage: ADULT,
        neutered: "intact",
        activity: "high",
        foodType: "dry",
      }),
    ).toEqual({
      species: "cat",
      lifeStage: ADULT,
      neutered: "intact",
      activity: undefined,
      foodType: "dry",
    });
  });

  it.each(["low", "normal"] as const)("dog %s → cat keeps it", (activity) => {
    expect(
      normaliseChoices({ species: "cat", lifeStage: ADULT, activity }).activity,
    ).toBe(activity);
  });

  it.each(["4 to under 12 months", "under 4 months"] as const)(
    "dog '%s' → cat clears the life stage",
    (lifeStage) => {
      expect(normaliseChoices({ species: "cat", lifeStage }).lifeStage).toBe(
        undefined,
      );
    },
  );

  it("adult → adult across species keeps life stage, neutered and low activity", () => {
    expect(
      normaliseChoices({
        species: "dog",
        lifeStage: ADULT,
        neutered: "neutered",
        activity: "low",
      }),
    ).toEqual({
      species: "dog",
      lifeStage: ADULT,
      neutered: "neutered",
      activity: "low",
      foodType: undefined,
    });
  });

  it("adult → young clears neutered status and activity", () => {
    expect(
      normaliseChoices({
        species: "dog",
        lifeStage: "under 4 months",
        neutered: "neutered",
        activity: "normal",
      }),
    ).toEqual({
      species: "dog",
      lifeStage: "under 4 months",
      neutered: undefined,
      activity: undefined,
      foodType: undefined,
    });
  });

  it("no species clears every dependent choice", () => {
    expect(
      normaliseChoices({
        lifeStage: ADULT,
        neutered: "intact",
        activity: "low",
      }),
    ).toEqual({
      species: undefined,
      lifeStage: undefined,
      neutered: undefined,
      activity: undefined,
      foodType: undefined,
    });
  });
});

describe("every offered combination → exactly one table factor (AC-11)", () => {
  it("walks the offered options and reaches all 10 table rows", () => {
    const factors = new Set<string>();
    let combinations = 0;
    for (const species of offeredOptions({}).species) {
      for (const lifeStage of offeredOptions({ species }).lifeStages) {
        const o = offeredOptions({ species, lifeStage });
        const neutereds = o.youngPet ? [undefined] : o.neuteredStatuses;
        const activities = o.youngPet ? [undefined] : o.activityLevels;
        for (const neutered of neutereds) {
          for (const activity of activities) {
            combinations += 1;
            const factor = lookupEnergyFactor({
              species,
              lifeStage,
              neutered,
              activity,
            });
            expect(factor).toBeTypeOf("number");
            factors.add(`${species}|${lifeStage}|${activity ?? "-"}|${factor}`);
          }
        }
      }
    }
    // dog: 2 young + 2×3 adult; cat: 1 young + 2×2 adult
    expect(combinations).toBe(2 + 6 + 1 + 4);
    // 'any' rows collapse neutered/intact to one row; the neutered vs intact
    // 'normal' rows differ by factor — so the distinct keys are the 10 table rows.
    expect(factors.size).toBe(10);
  });
});
