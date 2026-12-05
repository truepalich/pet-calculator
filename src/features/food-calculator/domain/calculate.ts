import {
  fail,
  ok,
  type FieldError,
  type Result,
} from "../../../shared/result.ts";
import {
  CALORIE_DENSITY_KCAL_PER_100G,
  DAYS_PER_MONTH,
  DAYS_PER_YEAR,
  RER_COEFFICIENT,
  RER_EXPONENT,
} from "./constants.ts";
import { lookupEnergyFactor } from "./factorTable.ts";
import {
  normaliseChoices,
  offeredOptions,
  type FoodChoices,
} from "./options.ts";
import { validateWeight } from "./weight.ts";

/** Raw form values: every choice optional, the weight as typed text (ADR-0002). */
export interface FoodCalculatorInput extends FoodChoices {
  readonly weight: string;
}

/** Unrounded amounts in grams; rounding and formatting happen in `ui/`. */
export interface FoodAmounts {
  readonly dailyGrams: number;
  readonly monthlyGrams: number;
  readonly yearlyGrams: number;
}

const missing = (field: string, message: string): FieldError => ({
  field,
  message,
});

/**
 * The one domain entry point: raw input in, either the unrounded daily, monthly and
 * yearly amounts or every field error at once (sad.md §4 choice 3). Never throws.
 */
export function calculateFoodAmounts(
  input: FoodCalculatorInput,
): Result<FoodAmounts> {
  const choices = normaliseChoices(input);
  const offered = offeredOptions(choices);
  const errors: FieldError[] = [];

  if (!choices.species) errors.push(missing("species", "Choose a species."));
  if (offered.lifeStages.length > 0 && !choices.lifeStage)
    errors.push(missing("lifeStage", "Choose a life stage."));
  if (offered.neuteredStatuses.length > 0 && !choices.neutered)
    errors.push(missing("neutered", "Choose a neutered status."));
  if (offered.activityLevels.length > 0 && !choices.activity)
    errors.push(missing("activity", "Choose an activity level."));

  const weight = validateWeight(input.weight, choices.species);
  if (!weight.ok) errors.push(...weight.errors);

  if (!choices.foodType)
    errors.push(missing("foodType", "Choose a food type."));

  const factor = lookupEnergyFactor(choices);
  if (
    errors.length > 0 ||
    !weight.ok ||
    !choices.foodType ||
    factor === undefined
  )
    return fail(errors);

  const rer = RER_COEFFICIENT * weight.value ** RER_EXPONENT;
  const mer = rer * factor;
  const dailyGrams =
    (mer / CALORIE_DENSITY_KCAL_PER_100G[choices.foodType]) * 100;

  return ok({
    dailyGrams,
    monthlyGrams: dailyGrams * DAYS_PER_MONTH,
    yearlyGrams: dailyGrams * DAYS_PER_YEAR,
  });
}
