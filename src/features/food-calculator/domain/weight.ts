import { fail, ok, type Result } from "../../../shared/result.ts";
import { WEIGHT_BOUNDS_KG } from "./constants.ts";
import type { Species } from "./factorTable.ts";

export const WEIGHT_FIELD = "weight";

/** Digits with at most one decimal separator (dot or comma), at least one digit. */
const ACCEPTED_WEIGHT = /^(?:\d+[.,]?\d*|[.,]\d+)$/;

/**
 * Applies the spec §5 accepted weight input rule; returns the number, or `undefined`
 * when the text is not a number under that rule. Never throws.
 */
export function parseWeight(text: string): number | undefined {
  const trimmed = text.trim();
  if (!ACCEPTED_WEIGHT.test(trimmed)) return undefined;
  return Number(trimmed.replace(",", "."));
}

/**
 * Parses the raw weight text and checks it is positive and, when a species is chosen,
 * inside that species' plausible ideal weight (boundaries accepted) — feature ADR-0002.
 */
export function validateWeight(
  text: string,
  species: Species | undefined,
): Result<number> {
  const weight = parseWeight(text);
  if (weight === undefined || weight <= 0) {
    return fail([
      {
        field: WEIGHT_FIELD,
        message: "Ideal weight must be a positive number in kg.",
      },
    ]);
  }
  if (species !== undefined) {
    const { min, max } = WEIGHT_BOUNDS_KG[species];
    if (weight < min || weight > max) {
      return fail([
        {
          field: WEIGHT_FIELD,
          message: `A ${species}'s ideal weight must be between ${min} and ${max} kg.`,
        },
      ]);
    }
  }
  return ok(weight);
}
