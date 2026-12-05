import { describe, expect, it } from "vitest";
import { parseWeight, validateWeight } from "./weight.ts";

const POSITIVE = "Ideal weight must be a positive number in kg.";
const CAT_RANGE = "A cat's ideal weight must be between 0.3 and 15 kg.";
const DOG_RANGE = "A dog's ideal weight must be between 0.5 and 90 kg.";

describe("parseWeight — accepted weight input (spec §5)", () => {
  it.each([
    ["4.5", 4.5],
    ["4,5", 4.5],
    [" 10 ", 10],
    ["1,000", 1.0],
    ["0", 0],
    // decided: one separator with digits on one side only is still "digits with at
    // most one decimal separator"
    ["4.", 4],
    [".5", 0.5],
    [",5", 0.5],
  ])("%j → %d", (text, expected) => {
    expect(parseWeight(text)).toBe(expected);
  });

  it.each([
    "",
    "   ",
    "-3",
    "4.5 kg",
    "1e1",
    "4,5,6",
    "4.5.6",
    "abc",
    ".",
    "+4",
    "4 5",
  ])("%j → not a number", (text) => {
    expect(parseWeight(text)).toBeUndefined();
  });
});

describe("validateWeight", () => {
  it("'4,5' and '4.5' give the same number (AC-07)", () => {
    expect(validateWeight("4,5", "cat")).toEqual({ ok: true, value: 4.5 });
    expect(validateWeight("4.5", "cat")).toEqual({ ok: true, value: 4.5 });
  });

  it.each(["", "0", "-3", "4.5 kg", "1e1", "4,5,6", "abc"])(
    "%j → positive-number message on the weight field (AC-05)",
    (text) => {
      expect(validateWeight(text, "dog")).toEqual({
        ok: false,
        errors: [{ field: "weight", message: POSITIVE }],
      });
    },
  );

  it("zero or not-a-number without species → positive-number message", () => {
    expect(validateWeight("0", undefined)).toEqual({
      ok: false,
      errors: [{ field: "weight", message: POSITIVE }],
    });
  });

  it.each([
    ["cat", "0.3"],
    ["cat", "15"],
    ["dog", "0.5"],
    ["dog", "90"],
  ] as const)("%s boundary %s is accepted (AC-06)", (species, text) => {
    expect(validateWeight(text, species)).toEqual({
      ok: true,
      value: Number(text),
    });
  });

  it.each([
    ["cat", "0.29", CAT_RANGE],
    ["cat", "15.01", CAT_RANGE],
    ["cat", "45", CAT_RANGE],
    ["dog", "0.49", DOG_RANGE],
    ["dog", "90.01", DOG_RANGE],
  ] as const)("%s %s → range message (AC-06)", (species, text, message) => {
    expect(validateWeight(text, species)).toEqual({
      ok: false,
      errors: [{ field: "weight", message }],
    });
  });

  it("no species + 45 → range not checked", () => {
    expect(validateWeight("45", undefined)).toEqual({ ok: true, value: 45 });
  });
});
