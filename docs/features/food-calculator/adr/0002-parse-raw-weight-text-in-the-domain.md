---
status: Accepted
owner: "Stanislav Tytarenko"
reviewers: ["Tech Lead"]
updated_at: "2026-12-05"
feature_size: "S"
ticket: "none (workshop, no tracker)"
---

# 0002 — Parse the raw weight text in the domain

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Stanislav Tytarenko (Tech Lead), with Claude during the design pass

## Context

The spec's accepted weight input rule says the ideal weight is digits with at most one decimal separator, either a dot or a comma, with leading and trailing spaces ignored. Anything else ("4.5 kg", "1e1", "4,5,6") is rejected as not a number with a message next to the weight field (AC-05), and "4,5" means 4.5 kg (AC-07). A native `<input type="number">` cannot enforce this: browsers accept exponent notation and treat the comma differently depending on the browser's language. So the weight field is a plain text field (with a decimal keypad hint on mobile). The open question was which layer turns that text into a number: the domain, or the shared `NumberInput` primitive that later calculators will reuse.

## Decision drivers

- Spec §5 accepted weight input rule, AC-05, AC-06, AC-07.
- CLAUDE.md / repo ADR-0002: domain functions validate input and return `Result<T>` with `FieldError[]`; they never throw on user input, and the UI renders the errors next to the fields.
- AC-05b: every missing or invalid field is reported at once, so all field errors should come from one source.
- SAD §1 quality goal 1: input rules are covered by fast unit tests in CI.

## Considered options

1. **The domain parses the raw text.** The UI passes the field's raw string; a pure domain function applies the accepted weight input rule, then the positive and species range checks, and returns either the number or a `FieldError` for the weight field. The shared `NumberInput` is a plain text input with no parsing logic.
2. **The shared `NumberInput` parses the text.** The primitive converts the text to `number | null` and passes a number on; the domain checks only that the number is positive and inside the species range.

## Decision outcome

**Chosen:** Option 1. The whole input rule (comma, spaces, rejecting "1e1" and "4,5,6") becomes a domain unit test, and every weight message (not a number, not positive, out of range) comes out of the same `Result`. That keeps AC-05b's "all messages at once" in one place. Option 2 would spread the rule across the UI layer and give one field two sources of error messages.

## Consequences

**Positive**
- One domain entry point takes the raw form input and returns either the calculated amounts or the complete list of field errors.
- `NumberInput` stays a reusable presentational primitive; a later calculator with different input rules does not inherit food-calculator parsing.

**Negative**
- The domain's input type carries the weight as a string, which reads slightly "UI-shaped" for a pure layer.
- Every calculator that needs numeric text input writes (or extracts) its own parser in its domain; a shared parser would only be extracted to `src/shared/` once a second feature needs the same rule.

**Neutral**
- Moving the parser into `src/shared/` later is a mechanical move with its tests (hours).

## Links

- Spec: [spec.md](../spec.md) §5 (accepted weight input, plausible ideal weight), AC-05, AC-05b, AC-06, AC-07
- SAD: [sad.md](../sad.md) §4
- Related ADR: [0001-derive-offered-options-and-factor-from-one-domain-table](./0001-derive-offered-options-and-factor-from-one-domain-table.md); repo [ADR-0002](../../../adr/0002-feature-folders-pure-domain.md)
