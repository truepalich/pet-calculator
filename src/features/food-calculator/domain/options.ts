import {
  FACTOR_TABLE,
  isYoungPetRow,
  type ActivityLevel,
  type FactorRow,
  type FoodType,
  type LifeStage,
  type NeuteredStatus,
  type Species,
} from "./factorTable.ts";
import { CALORIE_DENSITY_KCAL_PER_100G } from "./constants.ts";

/** The pet owner's choices; every one starts empty (spec §5). */
export interface FoodChoices {
  readonly species?: Species;
  readonly lifeStage?: LifeStage;
  readonly neutered?: NeuteredStatus;
  readonly activity?: ActivityLevel;
  readonly foodType?: FoodType;
}

export interface OfferedOptions {
  readonly species: readonly Species[];
  readonly lifeStages: readonly LifeStage[];
  readonly neuteredStatuses: readonly NeuteredStatus[];
  readonly activityLevels: readonly ActivityLevel[];
  readonly foodTypes: readonly FoodType[];
  /** True when the chosen life stage's factor depends on life stage only. */
  readonly youngPet: boolean;
}

const unique = <T>(values: readonly T[]): T[] => [...new Set(values)];

const isNeuteredStatus = (v: FactorRow["neutered"]): v is NeuteredStatus =>
  v === "neutered" || v === "intact";

const isActivityLevel = (v: FactorRow["activity"]): v is ActivityLevel =>
  v !== "not-asked";

const FOOD_TYPES = Object.keys(CALORIE_DENSITY_KCAL_PER_100G) as FoodType[];

/**
 * What the form offers for the current species and life stage, derived from the
 * factor table only (feature ADR-0001): a combination outside the table is never offered.
 */
export function offeredOptions(
  choices: Pick<FoodChoices, "species" | "lifeStage">,
): OfferedOptions {
  const speciesRows = FACTOR_TABLE.filter(
    (row) => row.species === choices.species,
  );
  const stageRows = speciesRows.filter(
    (row) => row.lifeStage === choices.lifeStage,
  );
  const youngPet = stageRows.some(isYoungPetRow);
  const adultRows = youngPet ? [] : stageRows;

  return {
    species: unique(FACTOR_TABLE.map((row) => row.species)),
    lifeStages: unique(speciesRows.map((row) => row.lifeStage)),
    neuteredStatuses: unique(
      adultRows.map((row) => row.neutered).filter(isNeuteredStatus),
    ),
    activityLevels: unique(
      adultRows.map((row) => row.activity).filter(isActivityLevel),
    ),
    foodTypes: FOOD_TYPES,
    youngPet,
  };
}

const keepIfOffered = <T>(
  value: T | undefined,
  offered: readonly T[],
): T | undefined =>
  value !== undefined && offered.includes(value) ? value : undefined;

/**
 * Keeps every dependent choice that is still offered and clears the ones that are
 * not (spec §5 Dependent choices).
 */
export function normaliseChoices(choices: FoodChoices): FoodChoices {
  const species = keepIfOffered(choices.species, offeredOptions({}).species);
  const lifeStage = keepIfOffered(
    choices.lifeStage,
    offeredOptions({ species }).lifeStages,
  );
  const offered = offeredOptions({ species, lifeStage });
  return {
    species,
    lifeStage,
    neutered: keepIfOffered(choices.neutered, offered.neuteredStatuses),
    activity: keepIfOffered(choices.activity, offered.activityLevels),
    foodType: keepIfOffered(choices.foodType, offered.foodTypes),
  };
}
