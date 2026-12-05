---
status: Draft
owner: "Stanislav Tytarenko"
reviewers: ["Tech Lead", "Security Lead"]
updated_at: "2026-12-05"
feature_size: "S"
---

# Spec — food-calculator

> **Glossary:** [CONTEXT](./CONTEXT.md) (feature) · [CONTEXT](../../../CONTEXT.md) (project)
> **Reference module / docs / channels used:** [`docs/idea-brief.md`](../../idea-brief.md), [`docs/architecture-map.md`](../../architecture-map.md), [`docs/adr/`](../../adr/), [`docs/roadmap.md`](../../roadmap.md); no reference module (greenfield, this feature sets the precedent).

## 1. Context

A cat or dog owner who wants to know how much to feed their pet typically finds either a feeding chart printed on the pack, which ignores the pet's age, neutered status and activity, or a calorie calculator that stops at kcal per day, so the owner still has to convert to grams. Neither tells them how much food to buy per month or per year. This observation comes from the researcher's scan during specify, not from user research (idea brief §3: personas are illustrative). This feature gives a pet owner an indicative daily food amount in grams, plus monthly and yearly totals, from a few facts about their pet (idea brief §7).

Why now: the project is a learning workshop. Its goal is to walk the whole spec-driven pipeline on a small, understandable domain, and the owner picked the food-amount calculator as the first feature because it has a richer domain than the human-age calculator (idea brief §2, §7; roadmap step 2). The skeleton (roadmap step 1) is in place, so this is the first real feature.

Committed approach: a browser-only, stateless calculator page. The pet owner enters species, ideal weight, life stage, neutered status, activity level and food type. The page computes the resting energy requirement (RER = 70 × kg^0.75), multiplies it by one energy factor looked up from a published factor table to get the maintenance energy requirement (MER), and divides by the food type's reference calorie density to get grams per day. Monthly (30 days) and yearly (365 days) totals follow, and the result always carries the "not veterinary advice" disclaimer. Grounding: the researcher verified the RER formula and the factor values against AAHA 2021 and the Pet Nutrition Alliance (this closes idea-brief risk 1). The calculators it found give kcal or cups, but none was confirmed to give grams plus monthly and yearly totals, which is the gap this page fills. The devil's-advocate's sharpest vector was an unverifiable oracle (coefficients invented, so tests only check the code against itself), and it is mitigated by citing one factor table (each row's source noted in §5) and anchoring one example on a published figure: AAHA's 4.5 kg → 216 kcal RER, used in AC-02. The other worked examples are calculated from the cited formula, factor table and density presets, not copied from a source. The success criterion from the brief is a working page with a complete artefact trail.

Traceability:
- RER formula and energy factors: AAHA 2021 Nutrition & Weight Management Guidelines, Box 1 (https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/2021-nutrition-and-weight-management/resourcepdfs/nutritiongl_box1.pdf); Pet Nutrition Alliance MER/RER sheet (https://petnutritionalliance.org/wp-content/uploads/2023/03/MER.RER_.PNA_.pdf); accessed 2026-12-05. AAHA's worked example gives 4.5 kg → 216 kcal/day RER, which matches this spec's formula (216.28).
- Food-type calorie densities: Royal Canin Academy, "Calculating the energy content of pet food" (https://academy.royalcanin.com/en/veterinary/calculating-the-energy-content-of-pet-food), which gives dry 280–480 and wet 70–130 kcal/100 g. This spec uses the midpoints: dry 380, wet 100. Limit: this is a manufacturer education page, and real foods vary by about ±30% from the midpoint (accepted owner trade-off for a simpler input).
- Sources state individual animals can vary by up to 50% from predicted values (PNA). The result is indicative by design (idea brief §5).
- Weight bounds have no cited source and are a spec decision (see §5).

## 2. Goals

- A pet owner gets an indicative daily food amount in grams for their cat or dog, plus monthly and yearly totals, without doing any unit conversion themselves.
- Every number the calculator produces can be traced to a cited formula, factor table and density preset, and at least one example is anchored on a published figure, so the workshop's tests check against an independent reference rather than only against the code itself.
- The feature goes through every applicable pipeline stage (specify → ship) and records each skipped stage, leaving a complete artefact trail for the workshop.

## 3. Non-goals

- Clinical accuracy or veterinary validation. The result is indicative and carries a disclaimer (idea brief §5).
- Pregnant or lactating pets, weight-loss plans, senior-specific needs and pets with medical conditions. These multiply the factor set, and the sources give no senior factor. The disclaimer points these owners to a veterinarian.
- Entering the food's exact calorie density, or choosing a brand. The owner chose dry/wet reference presets for simplicity, accepting about ±30% variance.
- Saving pet profiles, accounts or sharing results. The product is browser-only and stateless (ADR-0003, idea brief §5).
- Species other than cats and dogs, and breed-specific factors (idea brief §5).
- Mixed feeding (dry and wet together) and treats. Each calculation covers one food type; the disclaimer flags this (AC-13).
- Growth of large-breed dogs beyond 12 months. Large breeds keep growing until 18–24 months, but every dog from 12 months is treated as adult because breeds are out of scope. The disclaimer flags this (AC-13).

## 4. User stories

### US-01: See the daily food amount

**As a** Pet owner
**I want** to enter a few facts about my cat or dog and see how many grams of food it needs per day
**So that** I can feed it a sensible amount without converting kcal to grams myself

### US-02: See monthly and yearly totals

**As a** Pet owner
**I want** to see how much food my pet needs per month and per year
**So that** I can plan how much food to buy

### US-03: Understand input mistakes

**As a** Pet owner
**I want** a plain-language explanation next to any field I filled in wrongly
**So that** I can correct it instead of getting a wrong or empty result

### US-04: Know the result is indicative

**As a** Pet owner
**I want** to see that the result is indicative, not veterinary advice, and which pets it does not cover
**So that** I don't treat the number as a prescription and know when to ask a veterinarian

### US-05: Use it anonymously and privately

**As a** Pet owner
**I want** to use the calculator without signing up, with my pet's data staying on my device
**So that** I can get an answer quickly without giving away any information

### US-06: See only relevant options

**As a** Pet owner
**I want** to be offered only the options that apply to my pet's species and life stage
**So that** I'm not asked about neutered status or activity for a young pet, and I'm not offered an activity level that doesn't apply to my pet's species

### US-07: Verify against a published source

**As a** Workshop participant
**I want** the formula and energy factors cited from a published source, with at least one worked example matching a published figure
**So that** I can check the calculator against an independent reference rather than against its own code

### US-08: Trace the pipeline end to end

**As a** Workshop participant
**I want** each pipeline stage for this feature to leave an artefact, or a recorded reason why it was skipped
**So that** I can follow the whole spec-driven loop from idea to merged PR

## 5. Acceptance criteria

Reference data used by the criteria below (sources in §1 Traceability):

- **Resting energy requirement (RER)** = 70 × (ideal weight in kg)^0.75 kcal per day.
- **Daily energy requirement (MER)** = RER × energy factor.
- **Daily food amount** = MER ÷ calorie density of the chosen food type (dry food 380 kcal per 100 g, wet food 100 kcal per 100 g).
- **Monthly total** = unrounded daily food amount × 30. **Yearly total** = unrounded daily food amount × 365.
- **Display precision:** daily food amount in whole grams; monthly and yearly totals in kilograms with one decimal. Values are rounded to the nearest unit, halves rounded up.
- **Result contents:** a result shows exactly three values: the daily food amount (g), the monthly total (kg, labelled 30 days) and the yearly total (kg, labelled 365 days). RER, energy factor and MER are not displayed; the parenthesised calculations in the criteria below are derivations for verification, not displayed text.
- **Number format:** fixed, independent of the browser's language: a dot as the decimal separator and a comma as the thousands separator (for example "1,615 g", "5.0 kg").
- **Accepted weight input:** digits with at most one decimal separator, which may be a dot or a comma; leading and trailing spaces are ignored. Anything else (a unit suffix such as "4.5 kg", exponent notation such as "1e1", more than one separator such as "4,5,6") is rejected as not a number (AC-05). Consequence: "1,000" is read as 1.0 kg.
- **Choices start empty:** species, life stage, neutered status, activity level and food type have no preselected value when the page opens.
- **Dependent choices:** when species or life stage changes, every dependent choice (life stage, neutered status, activity level) that is still offered keeps its value; a choice that is no longer offered is cleared and must be chosen again.
- **When field messages appear:** field messages appear only when the Pet owner asks the calculator to calculate; a field's message disappears as soon as that field is changed.
- **Published factor table** (AAHA 2021, Pet Nutrition Alliance). The life stage labels below are the exact options offered:

| Species | Life stage | Neutered status | Activity level | Energy factor |
|---|---|---|---|---|
| Dog | under 4 months | not asked | not asked | 3.0 |
| Dog | 4 to under 12 months | not asked | not asked | 2.0 |
| Dog | adult (12 months or older) | any | low | 1.2 |
| Dog | adult (12 months or older) | neutered | normal | 1.6 |
| Dog | adult (12 months or older) | intact | normal | 1.8 |
| Dog | adult (12 months or older) | any | high | 2.0 |
| Cat | kitten (under 12 months) | not asked | not asked | 2.5 |
| Cat | adult (12 months or older) | any | low | 1.0 |
| Cat | adult (12 months or older) | neutered | normal | 1.2 |
| Cat | adult (12 months or older) | intact | normal | 1.4 |

- **Factor sources per row:** adult neutered and intact rows (dog 1.6 and 1.8, cat 1.2 and 1.4) use the Pet Nutrition Alliance point values, which fall inside AAHA's ranges. Dog adult low 1.2 is the value shared by AAHA (1.0–1.2) and PNA (1.2–1.4). Cat adult low 1.0 is given by both. Puppy 3.0 and 2.0 and kitten 2.5 are AAHA point values. Dog adult high 2.0 is the upper bound of AAHA's "light work" range (1.6–2.0); it is not a working-dog category. "any" means the neutered status is asked but does not change the factor.
- **Plausible ideal weight:** cat 0.3–15 kg, dog 0.5–90 kg, inclusive (spec decision, no cited source).

### AC-01 (US-01) — happy path

**Given** a Pet owner has entered a dog with an ideal weight of 10 kg, life stage adult, neutered, normal activity level, and dry food
**When** the Pet owner asks the calculator to calculate
**Then** the Pet owner sees a daily food amount of 166 grams (derivation, not displayed: RER 393.6 kcal × energy factor 1.6 = 629.8 kcal ÷ 380 kcal per 100 g = 165.7 g)

### AC-02 (US-01) — happy path

**Given** a Pet owner has entered a cat with an ideal weight of 4.5 kg, life stage adult, neutered, normal activity level, and wet food
**When** the Pet owner asks the calculator to calculate
**Then** the Pet owner sees a daily food amount of 260 grams (derivation, not displayed: RER 216.3 kcal × energy factor 1.2 = 259.5 kcal ÷ 100 kcal per 100 g = 259.5 g)

### AC-03 (US-01) — happy path

**Given** a Pet owner is filling in the calculator
**When** the Pet owner looks at the weight field
**Then** the field is labelled as the pet's ideal weight in kg; for an adult pet it explains that for an overweight or underweight pet the target weight should be entered, not the current weight; for a young pet (life stage under 4 months, 4 to under 12 months, or kitten) it explains that the pet's current weight should be entered, not its expected adult weight

### AC-04 (US-02) — happy path

**Given** the Pet owner from AC-01 sees a daily food amount of 166 grams
**When** the Pet owner reads the totals shown with the result
**Then** the Pet owner sees a monthly total of 5.0 kg labelled as 30 days and a yearly total of 60.5 kg labelled as 365 days, both derived from the unrounded daily food amount (derivation, not displayed: 4,972 g and 60,496 g)

### AC-05 (US-03) — error

**Given** a Pet owner has left the ideal weight empty, or entered zero, a negative number or text that is not a number under the accepted weight input rule above
**When** the Pet owner asks the calculator to calculate
**Then** no result is shown, and the system shows the Pet owner next to the weight field that the ideal weight must be a positive number in kg; the message disappears as soon as the Pet owner changes the weight field

### AC-05b (US-03) — error

**Given** a Pet owner has left one or more of the offered choices (species, life stage, neutered status, activity level, food type) unselected
**When** the Pet owner asks the calculator to calculate
**Then** no result is shown, and next to each unselected choice the Pet owner sees a message asking them to choose a value; all missing choices are reported at once, together with any weight message

### AC-06 (US-03) — domain invariant

**Given** a Pet owner has selected cat and entered an ideal weight of 45 kg (outside the plausible ideal weight for cats)
**When** the Pet owner asks the calculator to calculate
**Then** no result is shown, and the system tells the Pet owner next to the weight field that a cat's ideal weight must be between 0.3 and 15 kg; the same rule applies to dogs with 0.5 to 90 kg, and the boundary values themselves are accepted; while no species is selected, the range is not checked and only the missing-species message (AC-05b) is shown

### AC-07 (US-03) — happy path

**Given** a Pet owner types the ideal weight with a decimal comma, for example "4,5"
**When** the Pet owner asks the calculator to calculate
**Then** the weight is understood as 4.5 kg, and the result is the same as for "4.5"

### AC-08 (US-01) — domain invariant

**Given** a Pet owner sees a result
**When** the Pet owner changes any input
**Then** the previous result disappears until the Pet owner asks the calculator to calculate again ("a result is always shown with the inputs it was calculated from")

### AC-09 (US-06) — domain invariant

**Given** a Pet owner has selected dog and life stage under 4 months, entered an ideal weight of 5 kg and chosen dry food
**When** the Pet owner fills in the calculator
**Then** the calculator does not ask for neutered status or activity level ("a young pet's energy factor depends on life stage only"), and after the Pet owner asks it to calculate, the daily food amount shown is 185 grams (derivation, not displayed: RER 234.1 kcal × 3.0 = 702.2 kcal ÷ 380 kcal per 100 g)

### AC-10 (US-06) — domain invariant

**Given** a Pet owner has selected cat with life stage adult
**When** the Pet owner chooses an activity level
**Then** only low and normal are offered ("high activity applies to dogs only"); if the Pet owner had chosen high for a dog and then switches to cat, the activity choice is cleared and the Pet owner is asked to choose again, while low or normal is kept; likewise a dog's "4 to under 12 months" life stage is cleared on a switch to cat, while "adult (12 months or older)" is kept (the dependent-choices rule above)

### AC-11 (US-07) — domain invariant

**Given** a Workshop participant compares the calculator with the published factor table above
**When** the Workshop participant tries every combination of species, life stage, neutered status and activity level that the calculator offers
**Then** each combination produces exactly one energy factor, equal to the table's value; no combination outside the table is offered; and the page names the source of the factors (AAHA 2021 and Pet Nutrition Alliance) next to the disclaimer, visible whether or not a result is shown

### AC-12 (US-05) — authorization

**Given** a Pet owner opens the calculator for the first time
**When** the Pet owner uses it and later reloads the page
**Then** the Pet owner is never asked to sign in or give any personal information, nothing they entered is kept or sent anywhere, and after the reload the calculator is empty again, because no account exists and nothing is stored

### AC-13 (US-04) — cross-context

**Given** the product-wide rule that every calculator result carries the disclaimer
**When** the food calculator shows a result
**Then** the disclaimer, shown once on the page and placed directly after the result area, says the result is indicative and not veterinary advice, and says it does not cover pregnant or lactating pets, weight-loss plans, senior pets, pets with medical conditions, large-breed puppies still growing after 12 months, or feeding more than one food type or treats, and advises consulting a veterinarian in those cases; the same single disclaimer is visible when no result is shown

### AC-14 (US-08) — happy path

**Given** a Workshop participant opens this feature's folder after its pull request is merged
**When** the Workshop participant walks the pipeline stages from specify to ship
**Then** each stage has either its artefact or a recorded reason why it was skipped (for example "data-model skipped: no stored data")

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Time from "calculate" to result shown | ≤ 100 ms with 4× CPU slowdown applied | Chrome DevTools performance panel (CPU throttling 4×) on the production build, checked at `ship` |
| Initial page load (Largest Contentful Paint) | ≤ 2.5 s on the Lighthouse mobile profile | Lighthouse run on the production build at `ship` |
| Size of the app's scripts | ≤ 100 KB gzipped | build output at `ship` |
| Calculation accuracy | daily food amount within ±1 g of the worked examples in AC-01, AC-02 and AC-09; monthly and yearly totals in AC-04 exact to the displayed 0.1 kg; 10 of 10 factor-table rows reproduced exactly | unit tests in CI on every push |
| Accessibility | WCAG 2.2 AA: every field has a visible label, every error is associated with its field, a new result is announced to assistive technology | component tests querying by role and label in CI + Lighthouse accessibility audit at `review` |
| Browser support | latest 2 versions of Chrome, Firefox, Safari and Edge | manual smoke test at `ship` |
| Availability, throughput | N/A: static page with no server; every calculation runs on the Pet owner's device | — |

## 6.1 Security / privacy

- **Data classification:** public. Nothing is stored or transmitted; the inputs exist only on the page while it is open.
- **Personal data touched:** none. A pet's weight, species, life stage, neutered status and activity level are not personal data, and they are not kept.
- **AuthZ/AuthN impact:** none. There are no accounts, roles or permission checks (ADR-0003); every visitor is an anonymous Pet owner.
- **Abuse cases:**
  - Result taken as veterinary advice: the disclaimer sits next to the result (AC-13), and the coarse display precision avoids false exactness.
  - Text or script typed into the weight field: only numbers are accepted. Anything else is rejected with a field message (AC-05) and is never interpreted.
  - Absurd values meant to break the result: rejected by the plausible-weight rule (AC-06).
  - Data leak or cross-user access: impossible by construction, because nothing leaves the device or persists (AC-12).
  - Spam or automated abuse: N/A, because there is no server to load.
- **Security review:** N/A. There is no backend, no new authorization boundary and no personal data (S-size feature, ADR-0003).

## 7. Metrics / KPIs

- **Applicable pipeline stages completed for food-calculator** — baseline: 0, target: every applicable stage from `specify` to `ship` done, with each skipped stage recorded, by the time the PR is merged.
- **Acceptance criteria covered by at least one automated test** — baseline: 0%, target: 100% of §5 AC at `review`.
- **Reference examples reproduced** — baseline: 0 of 4 worked examples (AC-01, AC-02, AC-04, AC-09) and 0 of 10 factor-table rows, target: 4 of 4 and 10 of 10 passing at the end of `implement`.
- **CI health on main** — baseline: green at skeleton commit c010591, target: 100% green runs on main for the feature's merge and the 30 days after it.

## 8. Open questions

<!-- N/A: none open. The decisions surfaced in specify (factor combination rule, weight bounds, display precision, calculate trigger, large-breed growth) were all resolved with the owner on 2026-12-05. clarify (2026-12-05, easy) resolved 11 more in place: empty choices + missing-choice errors, young-pet weight, result contents, number format, rounding, accepted weight input, dependent choices, life-stage labels, field-message timing, single disclaimer + source credit, NFR measurement; none deferred. -->
