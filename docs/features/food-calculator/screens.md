---
status: draft
feature_size: "S"
tool: "code"
updated_at: "2026-12-05"
---

# Screens — food-calculator

> The canonical **screen manifest** — every screen in every state — produced by `screens` (between
> `api` and `tasks`) and read by `tasks` (each `ui` task cites SCR ids + states), `implement`
> (builds the screen to the declared states) and `review` (the built screen must match this).
> Downstream stages reference **only this manifest** — never the raw Figma / `.pen` file.

## Source

- **Tool:** code. `docs/design-system.md` does not exist yet, so the stage defaults to `code` mode (no design-tool MCP was used). Run `/sdd:design-system` before the next UI feature.
- **File:** inline wireframes below.
- **Inventory gap (noted):** there is no `docs/features/food-calculator/ux-flows.md`. The owner decided on 2026-12-05 to derive the screen inventory from spec §4 and sad.md §4 (choice 1: "the feature is a single screen, so there is no router") and §6 (the four refined flows), and not to run `ux-flows`. Result: one screen, SCR-01.
- **Component inventory gap (noted):** `src/shared/ui/` is empty and there is no design-system inventory. Every primitive below is therefore `NEW:`. sad.md §4 choice 5 already places them in `src/shared/ui/`.
- **Dependent-field visibility (decided with the owner on 2026-12-05):** fields appear progressively. A field is rendered only once the domain offers it (feature ADR-0001). Life stage appears after a species is chosen. Neutered status and activity level appear after an adult life stage is chosen. A field that is not rendered is not offered, so AC-05b never reports it as missing.

## Screens

### SCR-01 — Food calculator

The page has one screen, rendered by `FoodCalculator` inside the app shell, which keeps only the title and intro. The app shell's own "Not veterinary advice" sentence is removed so that the page shows the disclaimer once (AC-13, sad.md §11). The screen has three areas, top to bottom: the form, the result area, and the disclaimer with the source credit. The result area is always in the page as a polite live region (`role="status"`), so a new result is announced (spec §6 accessibility, sad.md §8). The disclaimer sits directly after it, with or without a result.

Form fields, in order: Species → Life stage → Neutered status → Activity level → Ideal weight (kg) → Food type → Calculate button. Ideal weight comes after life stage because its hint depends on the life stage (AC-03). Choices start with no value selected (spec §5 choices start empty). Option labels are the exact spec §5 table labels.

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| default | The page opens or reloads. Species, food type and the weight field are shown and empty. Life stage, neutered status and activity level are not yet offered, so they are not rendered. The weight field is labelled "Ideal weight (kg)" and shows no hint tied to a life stage. The result area is empty. The disclaimer and the AAHA 2021 / Pet Nutrition Alliance source credit are visible. Nothing is restored from storage. (AC-12, AC-13, AC-11; spec §5 choices start empty; sad.md §6 "Open and reload the page") | NEW: Field, NEW: Select, NEW: NumberInput, NEW: Button, NEW: ResultCard (empty), NEW: Disclaimer | wireframe "SCR-01 default" below |
| default · young pet | Species is chosen and the life stage is "under 4 months", "4 to under 12 months" (dog) or "kitten (under 12 months)" (cat). Neutered status and activity level are not rendered. The weight hint asks for the pet's current weight, not its expected adult weight. (AC-09, AC-03; sad.md §6 "Change an input", young-pet flag) | Field, Select, NumberInput, Button, ResultCard (empty), Disclaimer | wireframe "SCR-01 default · young pet" below |
| default · adult | Species is chosen and the life stage is "adult (12 months or older)". Neutered status (neutered / intact) and activity level appear. A dog is offered low / normal / high; a cat only low / normal. The weight hint asks for the target weight of an overweight or underweight pet, not its current weight. (AC-03, AC-10, AC-11; sad.md §6 "Change an input") | Field, Select, NumberInput, Button, ResultCard (empty), Disclaimer | wireframe "SCR-01 default · adult" below |
| validation | Calculate is pressed with at least one offered choice missing or an invalid weight. No result is shown. Every problem is shown at once, each message next to its field: a missing choice says "choose a value" (AC-05b); an empty, zero, negative or non-numeric weight says it must be a positive number in kg (AC-05); a weight outside the species range says a cat needs 0.3–15 kg or a dog 0.5–90 kg, boundaries accepted (AC-06). With no species chosen, the weight range is not checked. Each field with a message is marked invalid, and the message is linked to the field. (AC-05, AC-05b, AC-06; sad.md §6 "Reject missing or invalid input"; spec §6 accessibility) | Field (error slot), Select, NumberInput, Button, ResultCard (empty), Disclaimer | wireframe "SCR-01 validation" below |
| success | Calculate is pressed with valid input. The result area shows exactly three values: the daily food amount in whole grams, the monthly total in kg with one decimal labelled "30 days", and the yearly total in kg with one decimal labelled "365 days". The numbers use a fixed format: a dot as the decimal separator and a comma as the thousands separator. RER, the energy factor and MER are not displayed. A weight typed with a decimal comma ("4,5") gives the same result as "4.5". The live region announces the new result. The disclaimer stays directly after the result. (AC-01, AC-02, AC-04, AC-07, AC-09, AC-13; spec §5 result contents, number format, display precision; sad.md §6 "Calculate the daily amount and totals") | Field, Select, NumberInput, Button, ResultCard (filled), Disclaimer | wireframe "SCR-01 success" below |
| empty | A result or field messages are on screen and the Pet owner changes any input. The result disappears, and the result area returns to its empty default look. Only the edited field's message disappears; other messages stay. If species or life stage changed, a dependent choice that is no longer offered is cleared and has to be chosen again (for example, high activity on a switch to cat, or "4 to under 12 months" on a switch to cat). A choice that is still offered keeps its value, and a field that is no longer offered is no longer rendered. (AC-08, AC-10; spec §5 dependent choices, when field messages appear; sad.md §6 "Change an input") | Field, Select, NumberInput, Button, ResultCard (empty), Disclaimer | same layout as the default variants; no separate wireframe |
| loading | N/A: the calculation is a synchronous, in-process call on the device (sad.md §6, critical flow 2 N/A), with a target of ≤ 100 ms at 4× CPU slowdown (spec §6). There is no pending phase to show. | — | — |
| error | N/A: there is no API, network or contract (no `contracts/`, sad.md §3 "External runtime services: none"), and the domain never throws on user input. Every input problem is the `validation` state. | — | — |

```text
SCR-01 default
+------------------------------------------------------+
| Pet calculator                                       |
| Indicative calculators for cats and dogs.            |
|------------------------------------------------------|
| Species                                              |
| [ Choose…                                       v ]  |
|                                                      |
| Ideal weight (kg)                                    |
| [                                                 ]  |
|                                                      |
| Food type                                            |
| [ Choose…                                       v ]  |
|                                                      |
| [ Calculate ]                                        |
|------------------------------------------------------|
| (result area: empty, role="status")                  |
|------------------------------------------------------|
| Disclaimer: indicative result, not veterinary        |
| advice. Does not cover pregnant or lactating pets,   |
| weight-loss plans, senior pets, pets with medical    |
| conditions, large-breed puppies still growing after  |
| 12 months, or feeding more than one food type or     |
| treats. In those cases, consult a veterinarian.      |
| Energy factors: AAHA 2021, Pet Nutrition Alliance.   |
+------------------------------------------------------+
```

```text
SCR-01 default · young pet   (e.g. dog, under 4 months)
+------------------------------------------------------+
| Species            [ Dog                        v ]  |
| Life stage         [ under 4 months             v ]  |
| Ideal weight (kg)  [                              ]  |
|   Enter your pet's current weight, not its expected  |
|   adult weight.                                      |
| Food type          [ Choose…                    v ]  |
| [ Calculate ]                                        |
|------------------------------------------------------|
| (result area: empty)                                 |
|------------------------------------------------------|
| Disclaimer + source credit (as in default)           |
+------------------------------------------------------+
  no Neutered status, no Activity level (AC-09)
```

```text
SCR-01 default · adult   (e.g. cat, adult)
+------------------------------------------------------+
| Species            [ Cat                        v ]  |
| Life stage         [ adult (12 months or older) v ]  |
| Neutered status    [ Choose…  (neutered|intact) v ]  |
| Activity level     [ Choose…  (low|normal)      v ]  |
|                      dog: low | normal | high        |
| Ideal weight (kg)  [                              ]  |
|   If your pet is overweight or underweight, enter    |
|   its target weight, not its current weight.         |
| Food type          [ Choose…                    v ]  |
| [ Calculate ]                                        |
|------------------------------------------------------|
| (result area: empty)                                 |
|------------------------------------------------------|
| Disclaimer + source credit (as in default)           |
+------------------------------------------------------+
```

```text
SCR-01 validation   (Calculate pressed on the empty form)
+------------------------------------------------------+
| Species            [ Choose…                    v ]  |
|   ! Choose a species.                                |
| Ideal weight (kg)  [                              ]  |
|   ! Ideal weight must be a positive number in kg.    |
| Food type          [ Choose…                    v ]  |
|   ! Choose a food type.                              |
| [ Calculate ]                                        |
|------------------------------------------------------|
| (result area: empty, no result)                      |
|------------------------------------------------------|
| Disclaimer + source credit (as in default)           |
+------------------------------------------------------+
  range variant: cat + "45" → "! A cat's ideal weight
  must be between 0.3 and 15 kg." (AC-06)
```

```text
SCR-01 success   (AC-01 + AC-04: dog, adult, neutered, normal, 10 kg, dry)
+------------------------------------------------------+
| Species            [ Dog                        v ]  |
| Life stage         [ adult (12 months or older) v ]  |
| Neutered status    [ neutered                   v ]  |
| Activity level     [ normal                     v ]  |
| Ideal weight (kg)  [ 10                           ]  |
| Food type          [ dry                        v ]  |
| [ Calculate ]                                        |
|------------------------------------------------------|
| Daily food amount      166 g                         |
| Monthly total          5.0 kg   (30 days)            |
| Yearly total           60.5 kg  (365 days)           |
|   (role="status", announced)                         |
|------------------------------------------------------|
| Disclaimer + source credit (directly after result)   |
+------------------------------------------------------+
```

## New components

| Component | Why no existing primitive fits | Registered in design-system |
|---|---|---|
| Field | The inventory is empty (`src/shared/ui/` has no files, and there is no `docs/design-system.md`). Every form field needs the same wrapper: a visible label, an optional hint, and an error message linked to the control (`aria-describedby`, `aria-invalid`), as required by spec §6 accessibility. | pending |
| NumberInput | The inventory is empty. The weight is typed as text and parsed by the domain (feature ADR-0002), so this is a text input meant for decimal numbers (a dot or a comma), not `type="number"`, which would reject "4,5" (AC-07). | pending |
| Select | The inventory is empty. The five choices (species, life stage, neutered status, activity level, food type) need an empty "Choose…" start (spec §5) and options that come from the domain (feature ADR-0001). | pending |
| Button | The inventory is empty. The Calculate action needs one styled button built on tokens; later calculators reuse it. | pending |
| ResultCard | The inventory is empty. The result area must always be in the page as a polite live region (`role="status"`) that is empty until a result exists and then shows labelled values (spec §6, sad.md §8). The food-specific labels and formatting stay in the feature. | pending |
| Disclaimer | The inventory is empty. It holds the product-wide "indicative, not veterinary advice" text, with a slot for feature-specific exclusions and the source credit, and is rendered once by the feature screen (sad.md §8; AC-11, AC-13). | pending |
