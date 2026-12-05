---
status: Draft
owner: "Stanislav Tytarenko"
reviewers: ["Tech Lead"]
updated_at: "2026-12-05"
feature_size: "S"
target_surfaces: [web-frontend]
---

# Software Architecture Document — food-calculator

> **Inputs:** [spec](./spec.md) · [CONTEXT](./CONTEXT.md) (feature) · [CONTEXT](../../../CONTEXT.md) (project) · [architecture map](../../architecture-map.md) · repo ADRs [0001](../../adr/0001-stack-react-typescript-vite.md), [0002](../../adr/0002-feature-folders-pure-domain.md), [0003](../../adr/0003-no-persistence-browser-only.md).
> **ADR numbering:** "repo ADR-NNNN" = `docs/adr/`; "feature ADR-NNNN" = `docs/features/food-calculator/adr/`.

## 1. Introduction and goals

**Intent.** A browser-only, stateless calculator page that gives a Pet owner an indicative daily food amount in grams for their cat or dog, plus monthly (30 days) and yearly (365 days) totals, from species, ideal weight, life stage, neutered status, activity level and food type. Every number traces to a cited formula (RER = 70 × kg^0.75), one published factor table (AAHA 2021, Pet Nutrition Alliance) and two reference calorie densities (dry 380, wet 100 kcal per 100 g), so the tests check the code against an independent reference. It is the first real feature of the workshop, so it also sets the precedent for later calculators: the first `src/features/<slug>/` folder and the first shared UI primitives in `src/shared/ui/`.

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **Calculation accuracy against the published reference.** Every worked example and every factor-table row is reproduced, verified in CI.
2. **Accessibility.** WCAG 2.2 AA: labelled fields, errors tied to their fields, and the new result announced to assistive technology.
3. **A light, fast page.** A small script bundle, fast first paint and an instant calculation on a throttled CPU.

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Pet owner | Gets an indicative daily food amount plus monthly and yearly totals, anonymously and without any data leaving the device | No |
| Workshop participant | Verifies the numbers against the published sources and follows the artefact trail from specify to ship | No |
| Tech Lead (Stanislav Tytarenko) | SAD approval; owns the architecture decisions and the risks in §11 | Yes |

## 2. Constraints

**Technical.**
- TypeScript 5.9, strict mode, running in the browser; Node 22 (22.23.1 via Volta) is used only for the toolchain (repo ADR-0001).
- React 19.3 + Vite 8; Vitest 5 + Testing Library (jsdom); pnpm 10.33 (`package.json`).
- No datastore, no backend, no API, no browser storage: state lives in React `useState` and is lost on reload (repo ADR-0003). Adding any of these needs a new ADR.
- Layering: one feature folder `src/features/food-calculator/` with a pure `domain/` (no React, DOM or I/O) and a `ui/` that calls it; features never import each other; shared code goes to `src/shared/` (repo ADR-0002).
- Styling: CSS Modules per component; colors, spacing, radius and typography only from the CSS variables in `src/shared/styles/tokens.css`; no Tailwind, no CSS-in-JS, no third-party UI kit (repo ADR-0001, architecture map §Frontend).

**Organisational.**
- Learning workshop with one developer, the owner. No delivery date or effort budget is set; size S per `.size` (2–5 PRs, about a week).
- Every applicable pipeline stage leaves an artefact or a recorded skip reason (spec §2, AC-14).

**Conventions.**
- [`CLAUDE.md`](../../../CLAUDE.md) and the architecture map §Conventions are the convention files.
- Domain functions validate input and return `Result<T>` / `FieldError[]` from `src/shared/result.ts`; they never throw on user input.
- Metric units (kg, kcal, g). The domain works in raw numbers; rounding and formatting happen only in `ui/`.
- Unit tests `*.test.ts` next to `domain/` code; component tests `*.test.tsx` next to `ui/` components, querying by role and label.
- CI (`.github/workflows/ci.yml`): install → lint → format:check → typecheck → test → build, all green.

**Regulatory / external.**
- Data classification public; no personal data is touched or kept (spec §6.1). Security review N/A: no backend, no authorization boundary, no personal data.
- Results are indicative and must carry the "not veterinary advice" disclaimer (project CONTEXT: Disclaimer; spec AC-13).

## 3. Context and scope

A Pet owner opens a static web page, enters a few facts about their cat or dog and reads an indicative daily food amount with monthly and yearly totals. Everything is computed on the Pet owner's device; nothing is sent or stored. A Workshop participant does not use the page as an end user: they verify the calculator against the published sources through the repository's tests and CI.

<!-- brownfield: skeleton from scaffold (c010591) — src/app/App.tsx shell, src/shared/result.ts, src/shared/styles/{tokens,global}.css, empty src/features/ and src/shared/ui/. docs/architecture-map.md is still mode greenfield-bootstrap (reflects 4eb916d) but the skeleton matches its targets. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Pet owner | Person | Enters the pet's data in the browser, reads the result and the disclaimer |
| Workshop participant | Person | Reads the spec, the cited sources and the CI test results; compares worked examples and factor rows |
| Static file host | System (external) | Serves the built `dist/` files; runs no server-side logic and receives no calculator input |
| GitHub Actions CI | System (external) | Runs lint, format check, typecheck, tests and build on every push |

External runtime services: none. The calculator calls no third-party API. AAHA and the Pet Nutrition Alliance are cited sources whose values are copied into the code; the app does not contact them.

**C4 Context (L1):**

```mermaid
C4Context
    title food-calculator — System Context

    Person(owner, "Pet owner", "Anonymous cat or dog owner using the calculator in a browser")
    Person(participant, "Workshop participant", "Verifies the calculator against the published sources")
    System(app, "pet-calculator", "Browser-only indicative pet calculators; the food calculator computes daily grams plus monthly and yearly totals")
    System_Ext(host, "Static file host", "Serves the built dist/ files; no server-side logic")
    System_Ext(ci, "GitHub Actions CI", "Lint, format check, typecheck, tests and build on every push")

    Rel(owner, app, "Enters pet data, reads result and disclaimer", "Browser")
    Rel(host, owner, "Delivers the static page", "HTTPS")
    Rel(ci, app, "Builds and tests every push", "pnpm")
    Rel(participant, ci, "Reads test results for worked examples and factor rows", "GitHub")
```

## 4. Solution strategy

**Top strategic choices (the seeds for ADRs):**

1. **One surface: `web-frontend`, delivered as a client-side SPA.** The only actor at runtime is an anonymous Pet owner in a browser (spec §4, project CONTEXT), and there is no server to host anything else (repo ADR-0003). The UI-architecture choice is already fixed by the repo: a React SPA built by Vite into static files (repo ADR-0001). Server rendering is excluded because there is no server. The feature is a single screen, so there is no router, and form state is local `useState` with no state-management library (repo ADR-0003). This choice is recorded inline: it scores 1 of 3 on the blast-radius gate, because the alternatives are already excluded by repo ADRs.
2. **One factor table in the domain drives both the factor lookup and the offered options** → [feature ADR-0001](./adr/0001-derive-offered-options-and-factor-from-one-domain-table.md). The 10-row published table (with each row's source) is data in `domain/`. Pure functions derive the energy factor, the choices offered for the current species and life stage, and the clearing of dependent choices that are no longer offered. AC-11 then holds by construction, and the AC-09 and AC-10 rules are domain unit tests (quality goal 1).
3. **The domain owns the raw input: parsing, validation and calculation behind one entry point** → [feature ADR-0002](./adr/0002-parse-raw-weight-text-in-the-domain.md). The UI passes the raw form values, with the weight as typed text. One pure domain function applies the accepted weight input rule, checks the plausible range for the selected species and the missing choices, and returns either the unrounded daily, monthly and yearly amounts or every `FieldError` at once (AC-05, AC-05b, AC-06, AC-07). The domain never rounds; the UI rounds and formats (CLAUDE.md units rule).
4. **A result is always tied to the inputs it was calculated from.** The screen keeps three pieces of local state: the draft inputs, the field errors from the last calculate request, and the last result. Any input change clears the result (AC-08) and that field's message (spec §5, when field messages appear). Nothing is written to storage or sent anywhere (AC-12, repo ADR-0003).
5. **The first feature seeds the shared UI primitives.** The form and result building blocks (`Field`, `NumberInput`, `Select`, `Button`, `ResultCard`, `Disclaimer`) go into `src/shared/ui/` with their accessibility contract (visible label, error tied to its field, result announced), so the human-age calculator reuses them (CLAUDE.md styling rules, roadmap step 3). Only the food-specific copy, such as the disclaimer's exclusion list and the source credit, stays in the feature.

Each tactical decision in later sections traces to one of these seeds. A tactical decision that contradicts one is a red flag and belongs in §11.

## 5. Building block view

The feature follows the repo's feature-folder style with a pure domain layer (repo ADR-0002): `src/features/food-calculator/domain/` holds the factor table, input parsing, validation and calculation as pure TypeScript with no React, DOM or I/O. `ui/` holds the React screen that keeps local state, calls the domain and does all rounding and formatting. Reusable form and result primitives go into `src/shared/ui/` (§4 choice 5). The app shell composes the screen. Dependencies point one way: `app → features/food-calculator/ui → features/food-calculator/domain → shared/result.ts`, and `ui → shared/ui`. Nothing imports `ui/` from `domain/`, and no other feature imports this one.

**Internal decomposition:**

```
src/
├── app/
│   └── App.tsx                      renders <FoodCalculator /> (shell keeps title + intro only)
├── features/food-calculator/
│   ├── domain/
│   │   ├── factorTable.ts           the 10 published rows + per-row source (feature ADR-0001)
│   │   ├── options.ts               offered options for species/life stage + dependent-choice clearing
│   │   ├── weight.ts                accepted weight input rule + plausible range (feature ADR-0002)
│   │   ├── calculate.ts             one entry point: raw input → Result<amounts> (RER, MER, grams)
│   │   ├── constants.ts             calorie densities (dry 380, wet 100), weight bounds, 30 / 365 days
│   │   └── *.test.ts                worked examples, 10 factor rows, input and range rules
│   └── ui/
│       ├── FoodCalculator.tsx       draft / errors / result state; renders form, result, disclaimer
│       ├── FoodCalculator.module.css
│       ├── FoodCalculator.test.tsx  component tests by role and label
│       ├── format.ts                rounding + fixed number format (g, kg with one decimal)
│       └── index.ts                 exports FoodCalculator only
└── shared/
    ├── result.ts                    Result<T> / FieldError (existing)
    └── ui/                          Field, NumberInput, Select, Button, ResultCard, Disclaimer (new)
```

The file names above are a starting layout for `tasks`. The binding parts are the layer boundaries and the one-entry-point domain contract.

**C4 Container (L2):**

```mermaid
C4Container
    title food-calculator — Containers

    Person(owner, "Pet owner", "Anonymous cat or dog owner")

    System_Boundary(app, "pet-calculator") {
        Container(spa, "Web SPA", "React 19, TypeScript, Vite, CSS Modules", "web-frontend surface: app shell, food calculator screen, shared UI primitives, disclaimer and source credit")
        Container(domain, "Food calculator domain", "Pure TypeScript", "Factor table, offered options, weight parsing, validation and calculation, no I/O")
    }

    System_Ext(host, "Static file host", "Serves the built dist/ files")

    Rel(host, owner, "Delivers the built page", "HTTPS")
    Rel(owner, spa, "Enters pet data, reads result and disclaimer", "Browser")
    Rel(spa, domain, "Calls pure functions with raw form input", "In-process")
```

## 6. Runtime view

**Critical flow 1: choose options and calculate** (covers AC-01 to AC-10; the `sequences` stage refines the branches per AC)

```mermaid
sequenceDiagram
    actor Owner as Pet owner
    participant SPA as Web SPA (food calculator screen)
    participant Domain as Food calculator domain
    Owner->>SPA: changes species or life stage
    SPA->>Domain: asks for offered options and normalised choices
    Domain-->>SPA: offered options, dependent choices no longer offered are cleared
    SPA-->>Owner: shows only offered choices, hides any previous result
    Owner->>SPA: asks the calculator to calculate
    SPA->>Domain: calculate from raw inputs (weight as typed text)
    Domain->>Domain: parse weight, check missing choices and species weight range
    alt any input is missing or invalid
        Domain-->>SPA: every field error at once
        SPA-->>Owner: message next to each affected field, no result
    else all inputs valid
        Domain->>Domain: RER x energy factor from the table, divided by calorie density
        Domain-->>SPA: unrounded daily, monthly and yearly grams
        SPA->>SPA: rounds and formats (whole grams, kg with one decimal)
        SPA-->>Owner: shows the result, announced to assistive technology
    end
    Note over SPA: the disclaimer and source credit stay visible with or without a result
```

**Critical flow 2:** N/A. There is no async work, no external dependency and no event: every step is a synchronous in-process call on the Pet owner's device.

The flows below refine Critical flow 1 per acceptance criterion. Participants are generic: `<user>` is the Pet owner, `<ui>` is the food calculator screen, `<service>` is the pure food calculator domain. There is no `<data-store>`: nothing is persisted (repo ADR-0003, AC-12).

### Calculate the daily amount and totals

```mermaid
sequenceDiagram
    autonumber
    actor U as <user>
    participant UI as <ui>
    participant S as <service>
    Note over U,S: Precondition: every offered choice is selected and the weight is typed as text (US-01, US-02)
    U->>UI: asks the calculator to calculate
    UI->>S: calculate from the raw inputs (weight as typed text)
    S->>S: parse the weight text, a decimal comma reads as a dot (AC-07)
    S->>S: look up the one energy factor for the chosen combination, life stage only for a young pet (AC-09)
    S->>S: RER = 70 x kg^0.75, MER = RER x factor, daily grams = MER / calorie density
    S->>S: monthly = daily x 30, yearly = daily x 365, both from the unrounded daily amount
    S-->>UI: unrounded daily, monthly and yearly grams
    UI->>UI: rounds half up, daily to whole grams, totals to kg with one decimal, fixed number format
    UI-->>U: shows daily grams, monthly total (30 days) and yearly total (365 days), announced as a status update
    Note over UI: no persist step, the result lives only in screen state (AC-12)
    Note over U,S: Postcondition: the result shown matches the inputs it was calculated from (AC-01, AC-02, AC-04)
```

### Reject missing or invalid input

```mermaid
sequenceDiagram
    autonumber
    actor U as <user>
    participant UI as <ui>
    participant S as <service>
    Note over U,S: Precondition: at least one input is missing or invalid (US-03)
    U->>UI: asks the calculator to calculate
    UI->>S: calculate from the raw inputs (weight as typed text)
    S->>S: check that every offered choice is selected (AC-05b)
    S->>S: parse the weight text under the accepted weight input rule (AC-05)
    alt species is not selected
        S->>S: skip the weight range check, only the missing-species message (AC-06)
    else weight is empty, zero, negative or not a number
        S->>S: record the positive-number-in-kg message, no range check (AC-05)
    else species is selected and the weight is a positive number
        S->>S: check the species range, boundaries accepted, cat 0.3 to 15 kg, dog 0.5 to 90 kg (AC-06)
    end
    S-->>UI: every field error at once, no amounts
    UI-->>U: no result, a message next to each affected field
    U->>UI: changes a field that has a message
    UI-->>U: removes that field's message only
    Note over U,S: Postcondition: no result is shown until a calculate request passes validation
```

### Change an input

```mermaid
sequenceDiagram
    autonumber
    actor U as <user>
    participant UI as <ui>
    participant S as <service>
    Note over U,S: Precondition: the form may hold a result and field messages from the last calculate request
    U->>UI: changes any input
    UI->>UI: removes the previous result and that field's message (AC-08)
    alt species or life stage changed
        UI->>S: ask for the offered options and normalised choices for the new species and life stage
        S->>S: derive the options from the factor table only (AC-11)
        S-->>UI: offered options, whether the life stage is a young pet, kept and cleared dependent choices
        UI-->>U: shows only offered choices, no neutered status or activity for a young pet (AC-09), no high activity for a cat (AC-10)
        UI-->>U: a cleared choice is empty and must be chosen again (AC-10)
        UI-->>U: weight hint asks for the target weight of an adult or the current weight of a young pet (AC-03)
    else any other input changed
        UI-->>U: only the edited field changes
    end
    Note over U,S: Postcondition: no result is shown until the next calculate request (AC-08)
```

### Open and reload the page

```mermaid
sequenceDiagram
    autonumber
    actor U as <user>
    participant UI as <ui>
    participant S as <service>
    Note over U,S: Precondition: the static page is delivered, no account and no sign-in (AC-12)
    U->>UI: opens the calculator
    UI->>S: ask for the offered options for an empty form
    S-->>UI: offered options, nothing preselected
    UI-->>U: shows empty choices, an empty weight field and an empty result area
    UI-->>U: shows the disclaimer and the AAHA 2021 and Pet Nutrition Alliance source credit (AC-13, AC-11)
    Note over UI: no read from storage and no network call, nothing is restored or sent (AC-12)
    U->>UI: uses the calculator (the three flows above)
    UI-->>U: the single disclaimer and source credit stay directly after the result area, with or without a result (AC-13)
    U->>UI: reloads the page
    UI-->>U: every field is empty again and no result is shown (AC-12)
    Note over U,S: Postcondition: nothing entered was kept or sent anywhere
```

**Coverage (user stories and acceptance criteria → flows):**

| Spec item | Shown in |
|---|---|
| US-01 | Calculate the daily amount and totals · Change an input |
| US-02 | Calculate the daily amount and totals |
| US-03 | Reject missing or invalid input |
| US-04 | Open and reload the page |
| US-05 | Open and reload the page |
| US-06 | Change an input |
| US-07 | Change an input (options only from the table) · Open and reload the page (source credit) · rest non-runtime (see AC-11) |
| US-08 | N/A, non-runtime: pipeline artefacts, not a browser flow (see AC-14) |
| AC-01, AC-02 | Calculate the daily amount and totals (happy path) |
| AC-03 | Change an input (weight hint switches on the young-pet flag) |
| AC-04 | Calculate the daily amount and totals (totals from the unrounded daily amount) |
| AC-05 | Reject missing or invalid input (`else` weight not a positive number) |
| AC-05b | Reject missing or invalid input (missing-choice check, all errors at once) |
| AC-06 | Reject missing or invalid input (`alt` no species, `else` species range) |
| AC-07 | Calculate the daily amount and totals (decimal comma parse step) |
| AC-08 | Change an input (result and field message removed on any change) |
| AC-09 | Change an input (no neutered status or activity for a young pet) · Calculate the daily amount and totals (factor by life stage only) |
| AC-10 | Change an input (`alt` species or life stage changed: high activity not offered for a cat, cleared choice) |
| AC-11 | Change an input (options derived from the table only) · Open and reload the page (source credit). The "every offered combination gives exactly the table's factor" check is non-runtime: domain unit tests in CI |
| AC-12 | Open and reload the page (no storage read, no network call, empty after reload) · no persist step in any flow |
| AC-13 | Open and reload the page (single disclaimer directly after the result area, with or without a result) |
| AC-14 | N/A, non-runtime: verified by walking the feature folder after merge, not by a runtime flow |

**Flags (for `design` / downstream):**

- No participant outside §5: `<ui>` is the Web SPA container and `<service>` is the food calculator domain container. No `<data-store>`, `<external-system>` or `<message-bus>` appears in any flow.
- No persist note in any flow, so no new entity, column or index → `data-model` has nothing to model (skip with the reason "no stored data").
- The options request in "Change an input" also returns a young-pet flag that the UI uses for the AC-03 weight hint. This is consistent with feature ADR-0001 (one table drives options and factor) and needs no new ADR.

## 7. Deployment view

<!-- N/A: reuses existing deployment unit, no infra change -->

The feature ships inside the existing static build (`pnpm build` → `dist/`) created by the skeleton. It adds no server, no environment variable, no hosting configuration and no monitoring. The ship-stage measurements in §10 (Lighthouse, DevTools, bundle size) run against that production build.

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Logging | None. No server, and no console logging in production code. | — |
| Authentication / authorization | None. Every visitor is an anonymous Pet owner, with no accounts or roles. | repo ADR-0003, spec §6.1 |
| Error handling | Domain returns `Result<T>`; every invalid or missing field becomes a `FieldError` keyed by the input name, all reported at once. The UI shows each message next to its field only after a calculate request and removes it when that field changes. Nothing throws on user input. | `src/shared/result.ts`, CLAUDE.md, feature ADR-0002 |
| Persistence / privacy | No storage of any kind (no localStorage, sessionStorage, cookies or IndexedDB) and no network calls; a reload starts empty. | repo ADR-0003, AC-12 |
| Units and rounding | Domain works in unrounded kcal and grams. The UI rounds half up: daily amount to whole grams, monthly and yearly totals to kg with one decimal, both derived from the unrounded daily amount. | CLAUDE.md, spec §5 display precision |
| Internationalisation | English copy only. The number format is fixed and independent of the browser's language: a dot as decimal separator and a comma as thousands separator. | spec §5 number format |
| Accessibility | Every field has a visible label; an error is linked to its field (`aria-describedby`, `aria-invalid`); the result region is a polite live region (`role="status"`) that is always in the page so a new result is announced. Component tests query by role and label. | spec §6 accessibility, CLAUDE.md testing |
| Styling | CSS Modules per component; values only from `tokens.css`; shared primitives in `src/shared/ui/`. | repo ADR-0001, CLAUDE.md |
| Disclaimer and source credit | A single `Disclaimer` primitive (the product-wide "indicative, not veterinary advice" text plus a slot for feature-specific exclusions) is rendered once by the feature screen, directly after the result area, together with the AAHA 2021 / Pet Nutrition Alliance source credit, with or without a result. The app shell does not repeat it. | project CONTEXT (Disclaimer), AC-11, AC-13 |
| ID strategy / events / observability | N/A: no persisted entities, no events, no server. | — |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | [Derive the offered options and the energy factor from one domain table](./adr/0001-derive-offered-options-and-factor-from-one-domain-table.md) | Accepted | §4 |
| 0002 | [Parse the raw weight text in the domain](./adr/0002-parse-raw-weight-text-in-the-domain.md) | Accepted | §4 |

ADR files live under `docs/features/food-calculator/adr/NNNN-<title>.md`. Inherited repo decisions: [repo ADR-0001](../../adr/0001-stack-react-typescript-vite.md) (stack), [repo ADR-0002](../../adr/0002-feature-folders-pure-domain.md) (feature folders, pure domain), [repo ADR-0003](../../adr/0003-no-persistence-browser-only.md) (no persistence, browser-only).

## 10. Quality requirements

Each top-3 goal from §1 expanded into a full scenario, plus browser support from spec §6:

**QG-1. Calculation accuracy**
- **When:** the domain calculates the worked examples of AC-01, AC-02, AC-04 and AC-09 and looks up every row of the published factor table.
- **Then:** daily food amount within ±1 g of the worked examples in AC-01, AC-02 and AC-09; monthly and yearly totals in AC-04 exact to the displayed 0.1 kg; 10 of 10 factor-table rows reproduced exactly.
- **How verify:** unit tests in CI on every push. They are table-driven: one case per factor row, iterating the domain table from feature ADR-0001, and one case per worked example, including the AAHA-anchored 4.5 kg → 216 kcal RER from AC-02.

**QG-2. Accessibility**
- **When:** a Pet owner uses the calculator with assistive technology, triggers field errors, then calculates a valid result.
- **Then:** WCAG 2.2 AA: every field has a visible label, every error is associated with its field, a new result is announced to assistive technology.
- **How verify:** component tests querying by role and label in CI (label to field, error to field via its description, result inside a `status` region) + Lighthouse accessibility audit at `review`.

**QG-3. A light, fast page**
- **When:** the production build is loaded and used.
- **Then:** time from "calculate" to result shown ≤ 100 ms with 4× CPU slowdown applied; Largest Contentful Paint ≤ 2.5 s on the Lighthouse mobile profile; size of the app's scripts ≤ 100 KB gzipped.
- **How verify:** Chrome DevTools performance panel (CPU throttling 4×) on the production build, checked at `ship`; Lighthouse run on the production build at `ship`; build output at `ship`.

**QG-4. Browser support**
- **When:** the page is opened in a supported browser.
- **Then:** works in the latest 2 versions of Chrome, Firefox, Safari and Edge.
- **How verify:** manual smoke test at `ship`.

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| A factor or density is mistyped when copied from the sources, so tests check the code against itself (spec §1 unverifiable-oracle vector) | Medium | The factor table keeps each row's source next to its value (feature ADR-0001); the table-driven test asserts all 10 rows against spec §5; AC-02 is anchored on AAHA's published 216 kcal RER | Stanislav Tytarenko |
| The app shell already says "Not veterinary advice" (`src/app/App.tsx`), so with the feature's disclaimer the page would show it twice, against AC-13's "shown once" | Medium | The food-calculator UI task removes that sentence from the shell; the component test asserts exactly one disclaimer on the page | Stanislav Tytarenko |
| A monthly or yearly total is computed from the rounded daily amount, or through an extra intermediate kg conversion, and shows a total 0.1 kg off (AC-04: 166 g × 365 would give 60.6 kg instead of 60.5 kg) | Low | In `ui/format.ts`, kg = round(unrounded monthly or yearly grams / 100) / 10, in one step and never from the rounded daily amount; unit tests for AC-04 and for values next to a half boundary | Stanislav Tytarenko |
| The script budget (≤ 100 KB gzipped) is eaten by a new dependency | Low | No runtime dependency beyond React is added by this feature; bundle size is checked at `ship` | Stanislav Tytarenko |
| `docs/architecture-map.md` is still in greenfield-bootstrap mode (reflects 4eb916d) and will not describe the first feature folder or the shared primitives | Low | Re-run `/sdd:survey` after food-calculator ships so the map becomes `mode: current` | Stanislav Tytarenko |

**Accepted debt (acceptable in v1, plan to fix later):**
- The shared primitives in `src/shared/ui/` are shaped by their first consumer and may need small API changes when the human-age calculator reuses them.
- Calorie densities are fixed midpoints (dry 380, wet 100 kcal per 100 g), so real foods can differ by about ±30% (spec §1, §3); the disclaimer covers this.
- English-only copy with a fixed number format; no localisation layer.

## 12. Glossary

Terms come from the project [CONTEXT](../../../CONTEXT.md) and the feature [CONTEXT](./CONTEXT.md). Those files are canonical; this table only repeats the ones used in this document.

| Term | Meaning |
|---|---|
| Pet owner | A person who uses a calculator in the browser for their own cat or dog; anonymous, no account. |
| Workshop participant | A person walking the spec-driven pipeline on this product and verifying its artefacts against their sources. |
| Disclaimer | The product-wide notice that every calculator result is indicative and is not veterinary advice. |
| Indicative result | A calculator output meant as a starting point for the Pet owner's own judgement, not a prescription. |
| Species | Exactly one of cat or dog. |
| Ideal weight | The body weight in kg the calculation is based on: an adult pet's target healthy weight, a young pet's current weight. |
| Life stage | The pet's age band used for the energy factor (dog: under 4 months, 4 to under 12 months, adult; cat: kitten, adult). |
| Neutered status | Whether an adult pet is neutered/spayed or intact; not asked for a young pet. |
| Activity level | Low, normal or high (high for dogs only) for an adult pet. |
| Food type | Dry or wet, each with a fixed reference calorie density. |
| Calorie density | Energy per 100 g of the chosen food type, in kcal. |
| RER | Resting energy requirement: 70 × (ideal weight in kg)^0.75 kcal per day. |
| Energy factor | The multiplier from the published factor table that turns RER into MER. |
| MER | Maintenance energy requirement: RER × energy factor, in kcal per day. |
| Daily food amount | Grams of the chosen food per day: MER ÷ calorie density. |
| Monthly total | Daily food amount × 30 days. |
| Yearly total | Daily food amount × 365 days. |
| Offered options *(new, not yet in CONTEXT)* | The choices the calculator presents for the current species and life stage, derived from the factor table (feature ADR-0001). Flagged for a `/sdd:glossary food-calculator` follow-up. |
