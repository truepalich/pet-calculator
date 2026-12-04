---
status: Draft
owner: "Stanislav Tytarenko"
updated_at: "2026-12-04"
depth: "medium"
---

# Idea brief — pet-calculator

## 1. Raw idea

> briefly: it can be various calculators for pets, at the start for cats and dogs. calculator of human ages of your pet, how much food need your pets by month/year and other calculators. and want to add that this is just for understanding workshop, to go through the whole way

## 2. Problem

Primary goal (owner-reported): a learning workshop. The aim is to walk the whole spec-driven pipeline end to end (idea → spec → design → tasks → implement → review → ship) on a small, easy-to-understand domain. The product is the vehicle for learning, not the goal.

Product vehicle (owner-reported): a set of pet calculators, starting with cats and dogs. Examples are the pet's age in "human years" and how much food a pet needs per month or per year. More calculators may follow.

Desired observable outcome: one calculator, a **food-amount calculator** for cats and dogs (owner decision), shipped through every applicable pipeline stage. The pipeline artifacts and a working page should exist at the end.

## 3. Users

- **Workshop participant(s)** who go through the pipeline. This is the primary actor of the learning goal (owner-reported).
- **Cat and dog owners** who use the calculator in a browser. They are the nominal product users (owner-reported). No user research was done; we assume they are illustrative personas only.

## 4. Why now

The trigger is the owner's wish to learn the workflow (owner-reported). No external deadline or market trigger was established.

## 5. Out of scope

All owner-accepted for the first pass:

- **Other calculators** (human-age and the rest). They will be broken down later via roadmap. The first pass covers one calculator only, to keep the learning loop short.
- **Backend / API.** The first pass is web UI only, with the calculation done in the browser. As a result, `api` and most server-side sequences have little or nothing to do. This is accepted as part of the lesson.
- **Persistence.** There are no saved pet profiles and no storage, so the result disappears after a reload. `data-model` is expected to be skipped and the skip recorded.
- **Clinical accuracy.** The results are indicative and come with a "not veterinary advice" disclaimer. No veterinarian or standard-body validation is planned.
- **Species beyond cats and dogs.**

## 6. Risks

1. **The formula and coefficients are not yet sourced** (weakest assumption). The proposed approach is: resting energy (RER ≈ 70 × weight_kg^0.75 kcal) × a life-stage/activity factor ÷ the food's calorie density. This is an assumption from general knowledge; it was not verified against a source in this interview. If specify picks coefficients without a cited source, the acceptance criteria cannot be checked against an independent reference. This is reversible and cheap to fix in specify.
2. **Too many input states.** Life stage (puppy/kitten), neutered or not, activity level, and calorie density can multiply acceptance criteria and stretch the "short loop" goal. Specify should keep the factor set small.
3. **A thin pipeline on a UI-only, stateless feature.** Several stages (`api`, `data-model`, parts of `sequences`) will be skipped or near-empty, so the workshop will not exercise them. The owner accepted this tradeoff consciously.
4. **Misuse by real pet owners.** Low impact for a workshop; it is mitigated by the disclaimer.

Evidence ledger:

| Claim / question | Class | Source / origin | Finding / limit |
|---|---|---|---|
| Purpose is a learning workshop covering the whole pipeline | owner-reported | §1 raw words | — |
| First pass = one calculator, the food amount | owner-reported (decision) | interview answers 2–3 | The interviewer recommended age; the owner chose food |
| Web UI only, no persistence | owner-reported (decision) | interview answers 4, 6 | — |
| Indicative accuracy + disclaimer is enough | owner-reported (decision) | interview answer 5 | — |
| RER ≈ 70 × kg^0.75 and multiplier approach | assumption | interviewer's general knowledge | Not source-verified; verify in specify |
| Repo is greenfield (no code yet) | source-verified | `README.md`, `.gitignore`, git log @ 5855e8f | Only a title README exists |

Critique was done inline. No independent devil's-advocate was dispatched, because the work has low risk, is reversible, and touches no data, access, or public contracts.

## 7. Recommendation

Direction (owner-accepted): build a **food-amount calculator for cats and dogs** as a browser-only, stateless web page. It shows the daily amount and the monthly/yearly totals, uses an indicative, cited formula, and carries a disclaimer. This one feature goes through every applicable pipeline stage; skipped stages are recorded explicitly.

Intended result: a working page plus a complete artifact trail (spec, SAD, tasks, tests, review, PR) that the workshop can walk through.

Main tradeoff: the food calculator gives richer acceptance criteria than the age calculator, but makes the loop longer. A UI-only design shortens the loop but leaves `api` and `data-model` unexercised.

Rejected alternatives:
- Human-age calculator first. It is simpler, but the owner preferred the richer domain.
- Two calculators in one feature. Rejected because it makes the loop longer.
- Roadmap-first. Deferred: the roadmap comes after the first loop.
- Web UI + API. Rejected to keep it simple.
- Saved profiles. Rejected because they double the scope.

Since the repo is greenfield, the stack and skeleton are chosen in `survey` (foundation) → `scaffold`, before or alongside specify.

Outcome: ready-for-specify

Next action: `/sdd:survey` (greenfield foundation: stack + skeleton), then `/sdd:specify food-calculator`.

## 8. Open questions

| Unknown | Consequence | Blocking? | Verification action | Owner |
|---|---|---|---|---|
| Exact formula, coefficients, and their source | Acceptance criteria cannot be checked against a reference | Non-blocking for specify (it is resolved there) | Cite a primary or reputable source during specify | Stanislav Tytarenko |
| Which input factors to support (life stage, neutered, activity, calorie density) | Scope/AC count | Non-blocking | Decide in specify; keep the set minimal | Stanislav Tytarenko |
| Front-end stack and tooling | Affects survey/scaffold | Non-blocking | Decide in `/sdd:survey` foundation session | Stanislav Tytarenko |
