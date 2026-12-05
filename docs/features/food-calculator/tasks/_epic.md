# Epic — food-calculator

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **ADRs:** [adr/](../adr/) · **Data model:** N/A (no stored data) · **API:** N/A (no external interface)

## Goal

Ship a browser-only, stateless calculator page that gives a Pet owner an indicative daily food amount in grams for their cat or dog, plus monthly (30 days) and yearly (365 days) totals (spec §2 goal 1). Every number traces to the cited RER formula, the 10-row published factor table and the two density presets, verified by table-driven domain tests (spec §2 goal 2). The feature leaves a complete artefact trail for the workshop (spec §2 goal 3).

## Scope

- **In:** `src/features/food-calculator/domain/` (factor table, offered options, weight parsing, one calculate entry point), `src/features/food-calculator/ui/` (FoodCalculator screen, formatting), the first shared primitives in `src/shared/ui/` (Field, NumberInput, Select, Button, ResultCard, Disclaimer), `src/app/App.tsx` wiring, `docs/features/food-calculator/pipeline-trail.md`.
- **Out:** clinical accuracy; pregnant/lactating, weight-loss, senior or ill pets; exact calorie density or brands; saving profiles or sharing; species other than cats and dogs; mixed feeding and treats; large-breed growth after 12 months (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain: factor table + constants"]
    T2["T2 domain: offered options"]
    T3["T3 domain: weight parsing"]
    T4["T4 domain: calculate entry point"]
    T5["T5 ui: format values"]
    T6["T6 ui: shared form primitives"]
    T7["T7 ui: ResultCard + Disclaimer"]
    T8["T8 ui: FoodCalculator form"]
    T9["T9 ui: result + disclaimer on screen"]
    T10["T10 wiring: App shell"]
    T11["T11 docs: pipeline trail"]
    T1 --> T2
    T1 --> T3
    T1 --> T4
    T2 --> T4
    T3 --> T4
    T2 --> T8
    T4 --> T8
    T6 --> T8
    T5 --> T9
    T7 --> T9
    T8 --> T9
    T9 --> T10
```

**Waves:** 1 — T1, T5, T6, T7, T11 (parallel) · 2 — T2, T3 (parallel) · 3 — T4 · 4 — T8 · 5 — T9 · 6 — T10. T8 → T9 share `FoodCalculator.*` (serialized lane).

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Encode the published factor table, its lookup and the reference constants](./t01-factor-table-and-constants.md) | domain | — | 10 of 10 factor rows reproduced by a table-driven test |
| T2 | [Derive the offered options and dependent-choice clearing](./t02-offered-options.md) | domain | T1 | options/clearing tests pass; every offered combination → exactly one table factor |
| T3 | [Parse and range-check the raw weight text](./t03-weight-parsing.md) | domain | T1 | every accepted/rejected input and species boundary tested |
| T4 | [Calculate the amounts behind one domain entry point](./t04-calculate-entry-point.md) | domain | T1, T2, T3 | AC-01/02/04/09 within ±1 g; all missing-choice errors at once |
| T5 | [Round and format the result values](./t05-format-result-values.md) | ui | — | "166 g", "5.0 kg", "60.5 kg" and half-boundary cases pass |
| T6 | [Build shared Field, NumberInput, Select, Button](./t06-shared-form-primitives.md) | ui | — | label/hint/error a11y component tests pass |
| T7 | [Build shared ResultCard and Disclaimer](./t07-shared-result-and-disclaimer.md) | ui | — | status region always present; disclaimer slot tests pass |
| T8 | [Build the FoodCalculator form](./t08-food-calculator-form.md) | ui | T2, T4, T6 | SCR-01 default/young/adult/validation/empty component tests pass |
| T9 | [Show the result, disclaimer and source credit](./t09-result-and-disclaimer-on-screen.md) | ui | T5, T7, T8 | SCR-01 success; AC-01/02/04/07/08/13 component tests pass |
| T10 | [Wire FoodCalculator into the app shell](./t10-wire-into-app-shell.md) | wiring | T9 | one disclaimer, no storage/network, empty after remount; build green |
| T11 | [Record the pipeline artefact trail](./t11-pipeline-trail.md) | docs | — | a row per stage specify→ship, none blank |

## Risks / Hard rules

- `domain/` is pure: no React, DOM, I/O or `ui/` import; domain never rounds; returns `Result<T>`, never throws on user input (CLAUDE.md, repo ADR-0002, feature ADR-0002).
- Options and factors come only from the one domain table; `ui/` never encodes species or life-stage rules (feature ADR-0001).
- No storage, no backend, no network: local `useState` only (repo ADR-0003, AC-12).
- Factor/density test oracles are literals copied from spec §5, never the code's own table (sad §11 risk 1).
- Monthly/yearly kg from the unrounded grams in one step (sad §11 risk 3).
- The disclaimer appears once: T10 removes the shell's sentence (sad §11 risk 2).
- No new runtime dependency (bundle ≤ 100 KB gzipped, sad §11 risk 4); CSS Modules + `tokens.css` only.
