import type { FoodType, Species } from "./factorTable.ts";

/** Calorie density of each food type, kcal per 100 g (spec §5 Reference data). */
export const CALORIE_DENSITY_KCAL_PER_100G: Readonly<Record<FoodType, number>> =
  { dry: 380, wet: 100 };

/** Plausible ideal weight per species, kg, inclusive (spec §5). */
export const WEIGHT_BOUNDS_KG: Readonly<
  Record<Species, { readonly min: number; readonly max: number }>
> = {
  cat: { min: 0.3, max: 15 },
  dog: { min: 0.5, max: 90 },
};

/** Monthly total = unrounded daily amount × 30 (spec §5). */
export const DAYS_PER_MONTH = 30;
/** Yearly total = unrounded daily amount × 365 (spec §5). */
export const DAYS_PER_YEAR = 365;

/** RER = 70 × (ideal weight in kg)^0.75 kcal per day (spec §5). */
export const RER_COEFFICIENT = 70;
export const RER_EXPONENT = 0.75;
