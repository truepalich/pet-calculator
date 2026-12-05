---
status: living
updated_at: "2026-12-05"
---

# Roadmap — pet-calculator

> **A decomposition, not a promise.** The overall idea broken into incremental steps: what each
> step is, where it comes from, how big it is — or that nobody has looked at it yet — and in which
> order, and parallel lanes, we walk them. **No dates** (except shipped history), **no scores** —
> order is the prioritization. The *solution* for any step lives in its `docs/features/<slug>/`
> spec, not here.

## Destination

A working browser-only page of indicative cat-and-dog calculators exists, and the whole spec-driven pipeline has been walked on it end to end, from idea to merged PR.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | Project skeleton (`scaffold`): Vite + React + TS app shell, test harness, lint/typecheck, design tokens, CI; the app builds, boots and runs an empty test suite | `docs/architecture-map.md` §Module inventory | S | idea |
| 2 | Food-amount calculator (`food-calculator`): a cat or dog owner enters the pet's data and sees the daily food amount plus monthly/yearly totals, with a "not veterinary advice" disclaimer | `docs/idea-brief.md` §7. Recommendation | S | building → [`docs/features/food-calculator/`](features/food-calculator/spec.md) |
| 3 | Human-age calculator (`human-age-calculator`): a cat or dog owner enters the pet's age and sees its equivalent in "human years" | `docs/idea-brief.md` §1. Raw idea | S | idea |
| 4 | Other pet calculators → see [Not yet specified](#not-yet-specified) | `docs/idea-brief.md` §1. Raw idea | fog | idea |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|
| Other pet calculators | Which calculators beyond food and human-age are wanted at all, and for whom; the brief only says "and other calculators" | 4 | A conversation with the owner after the first loop ships (D1), then one `specify` per chosen calculator |

## Out of scope

- Backend / API — the product is browser-only; adding one needs a new ADR (`docs/idea-brief.md` §5, ADR-0003).
- Persistence (saved pet profiles, storage) — results are stateless by decision (`docs/idea-brief.md` §5, ADR-0003).
- Clinical accuracy / veterinary validation — results are indicative and carry a disclaimer (`docs/idea-brief.md` §5).
- Species beyond cats and dogs (`docs/idea-brief.md` §5).

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D1 | Which further calculators (beyond food amount and human age) should the product offer? | grilling | human | 4 |

## Decisions so far

- The project is a learning workshop; the product is the vehicle → [`docs/idea-brief.md`](idea-brief.md) §2
- First pass = one calculator, food amount, before any other → [`docs/idea-brief.md`](idea-brief.md) §7
- Stack: React 19 + TypeScript + Vite, CSS Modules, Vitest → [`ADR-0001`](adr/0001-stack-react-typescript-vite.md)
- One folder per calculator with a pure `domain/` and a `ui/` layer; shared primitives in `src/shared/ui/` → [`ADR-0002`](adr/0002-feature-folders-pure-domain.md)
- Browser-only, no persistence → [`ADR-0003`](adr/0003-no-persistence-browser-only.md)

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Project skeleton"] -->|app shell, test harness and tokens must exist| s2["2 · Food-amount calculator"]
  s2 -->|reuses the shared UI primitives food-calculator creates in src/shared/ui| s3["3 · Human-age calculator"]
  s4["4 · Other calculators (fog)"]
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | 1: repo root config + `src/app/` + `src/shared/styles/` (new) — single lane | 2 |
| 2 | 2 | 2: `src/features/food-calculator/` (new) + `src/shared/ui/` (new) — single lane | 3 |
| 3 | 3 | 3: `src/features/human-age-calculator/` (new), wiring in `src/app/App.tsx` (new) — single lane | — |

## Shipped

| Step | Shipped | Link |
|---|---|---|
