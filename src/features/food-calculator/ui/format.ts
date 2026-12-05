// Fixed number format, independent of the browser language (spec §5): a dot as the
// decimal separator and a comma as the thousands separator.
const GRAMS = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const KILOGRAMS = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Nearest whole unit, halves rounded up (amounts are never negative). */
const roundHalfUp = (value: number): number => Math.floor(value + 0.5);

/** Unrounded grams → whole grams, e.g. "166 g", "1,615 g". */
export function formatGrams(unroundedGrams: number): string {
  return `${GRAMS.format(roundHalfUp(unroundedGrams))} g`;
}

/**
 * Unrounded grams → kilograms with one decimal, rounded in one step from the
 * unrounded grams (sad.md §11 risk 3), e.g. "5.0 kg", "60.5 kg".
 */
export function formatKilograms(unroundedGrams: number): string {
  return `${KILOGRAMS.format(roundHalfUp(unroundedGrams / 100) / 10)} kg`;
}
