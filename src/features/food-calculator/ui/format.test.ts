import { afterEach, describe, expect, it, vi } from "vitest";
import { formatGrams, formatKilograms } from "./format.ts";

describe("formatGrams — whole grams, half up, fixed format", () => {
  it.each([
    [165.742, "166 g"], // AC-01
    [259.5, "260 g"], // AC-02, half up
    [259.49, "259 g"],
    [1615, "1,615 g"],
    [1614.5, "1,615 g"],
  ])("%d → %s", (grams, expected) => {
    expect(formatGrams(grams)).toBe(expected);
  });
});

describe("formatKilograms — one decimal from unrounded grams in one step", () => {
  it.each([
    [4972.3, "5.0 kg"], // AC-04 monthly
    [60496, "60.5 kg"], // AC-04 yearly (166 g × 365 would give 60.6)
    [60450, "60.5 kg"], // half boundary, up
    [60449.9, "60.4 kg"], // just below the half boundary
    [1234567, "1,234.6 kg"],
  ])("%d g → %s", (grams, expected) => {
    expect(formatKilograms(grams)).toBe(expected);
  });
});

describe("number format is independent of the browser language", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("still uses a dot decimal and comma thousands under a decimal-comma default locale", async () => {
    const Original = Intl.NumberFormat;
    vi.spyOn(Intl, "NumberFormat").mockImplementation(function (
      locales?: Intl.LocalesArgument,
      options?: Intl.NumberFormatOptions,
    ) {
      return new Original(locales ?? "de-DE", options);
    });
    vi.spyOn(Number.prototype, "toLocaleString").mockImplementation(function (
      this: number,
      locales?: Intl.LocalesArgument,
      options?: Intl.NumberFormatOptions,
    ) {
      return new Original(locales ?? "de-DE", options).format(this);
    });
    vi.resetModules();
    const fresh = await import("./format.ts");
    expect(fresh.formatKilograms(1234567)).toBe("1,234.6 kg");
    expect(fresh.formatGrams(1615)).toBe("1,615 g");
  });
});
