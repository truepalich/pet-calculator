export type Species = "cat" | "dog";

/** Life stage values are the exact spec §5 labels offered to the pet owner. */
export type LifeStage =
  | "under 4 months"
  | "4 to under 12 months"
  | "kitten (under 12 months)"
  | "adult (12 months or older)";

export type NeuteredStatus = "neutered" | "intact";
export type ActivityLevel = "low" | "normal" | "high";
export type FoodType = "dry" | "wet";

const AAHA = "AAHA 2021";
const PNA = "Pet Nutrition Alliance";

export interface FactorRow {
  readonly species: Species;
  readonly lifeStage: LifeStage;
  /** "any": asked but does not change the factor; "not-asked": young pet. */
  readonly neutered: NeuteredStatus | "any" | "not-asked";
  readonly activity: ActivityLevel | "not-asked";
  readonly factor: number;
  readonly source: string;
}

/**
 * The published energy-factor table (spec §5), one flat row per complete combination
 * (feature ADR-0001). Each row carries its source next to its value.
 */
export const FACTOR_TABLE: readonly FactorRow[] = [
  {
    species: "dog",
    lifeStage: "under 4 months",
    neutered: "not-asked",
    activity: "not-asked",
    factor: 3.0,
    source: AAHA,
  },
  {
    species: "dog",
    lifeStage: "4 to under 12 months",
    neutered: "not-asked",
    activity: "not-asked",
    factor: 2.0,
    source: AAHA,
  },
  {
    species: "dog",
    lifeStage: "adult (12 months or older)",
    neutered: "any",
    activity: "low",
    factor: 1.2,
    source: `${AAHA}, ${PNA}`,
  },
  {
    species: "dog",
    lifeStage: "adult (12 months or older)",
    neutered: "neutered",
    activity: "normal",
    factor: 1.6,
    source: PNA,
  },
  {
    species: "dog",
    lifeStage: "adult (12 months or older)",
    neutered: "intact",
    activity: "normal",
    factor: 1.8,
    source: PNA,
  },
  {
    species: "dog",
    lifeStage: "adult (12 months or older)",
    neutered: "any",
    activity: "high",
    factor: 2.0,
    source: `${AAHA} (light work, upper bound)`,
  },
  {
    species: "cat",
    lifeStage: "kitten (under 12 months)",
    neutered: "not-asked",
    activity: "not-asked",
    factor: 2.5,
    source: AAHA,
  },
  {
    species: "cat",
    lifeStage: "adult (12 months or older)",
    neutered: "any",
    activity: "low",
    factor: 1.0,
    source: `${AAHA}, ${PNA}`,
  },
  {
    species: "cat",
    lifeStage: "adult (12 months or older)",
    neutered: "neutered",
    activity: "normal",
    factor: 1.2,
    source: PNA,
  },
  {
    species: "cat",
    lifeStage: "adult (12 months or older)",
    neutered: "intact",
    activity: "normal",
    factor: 1.4,
    source: PNA,
  },
];

export interface FactorCombination {
  readonly species?: Species;
  readonly lifeStage?: LifeStage;
  readonly neutered?: NeuteredStatus;
  readonly activity?: ActivityLevel;
}

/** True when the row's neutered/activity are not asked (a young pet). */
export const isYoungPetRow = (row: FactorRow): boolean =>
  row.neutered === "not-asked";

const matches = (row: FactorRow, c: FactorCombination): boolean => {
  if (row.species !== c.species || row.lifeStage !== c.lifeStage) return false;
  if (isYoungPetRow(row)) return true;
  const neuteredOk =
    c.neutered !== undefined &&
    (row.neutered === "any" || row.neutered === c.neutered);
  return neuteredOk && row.activity === c.activity;
};

/**
 * The one energy factor for a combination, or `undefined` when the combination is
 * outside the published table. Never throws.
 */
export function lookupEnergyFactor(
  combination: FactorCombination,
): number | undefined {
  return FACTOR_TABLE.find((row) => matches(row, combination))?.factor;
}
