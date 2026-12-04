---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-04"
reflects_commit: "4eb916d"
# machine-readable keys — decided toolchain (greenfield); "" = not decided.
language: "typescript 5 (node 22 toolchain)"
build_cmd: "pnpm build"
test_cmd: "pnpm test"
lint_cmd: "pnpm lint"
migration_tool: ""
frontend: "react 19 + vite + css-modules"
---

# Architecture map — pet-calculator

> **Greenfield foundation (target baseline).** The repo has no source code yet (only `README.md`,
> `.gitignore`, `docs/`). This map fixes the foundation that `/sdd:scaffold` will create.
> The paths cited below are **targets** that the scaffold creates; they do not exist yet.
> Re-run `survey` after scaffold to turn this into a `mode: current` map with real anchors.
> Decisions: [ADR-0001](adr/0001-stack-react-typescript-vite.md),
> [ADR-0002](adr/0002-feature-folders-pure-domain.md),
> [ADR-0003](adr/0003-no-persistence-browser-only.md).

## Stack

- Language / runtime: TypeScript in strict mode. It runs in the browser, and Node 22 is used only for the toolchain (`package.json`, `tsconfig.json` — target).
- Frameworks: React 19, Vite (dev server + bundler).
- Package manager: pnpm.
- Tests: Vitest + @testing-library/react (jsdom environment).
- Lint / format: ESLint (typescript-eslint, react-hooks) + Prettier.
- Build / test / lint: `pnpm build` (runs `tsc -b && vite build`), `pnpm test` (runs `vitest run`), `pnpm lint` (runs `eslint .`), `pnpm typecheck` (runs `tsc -b --noEmit`).
- Hosting: a static build (`dist/`); there is no server.

## C4 — system as it is

Target baseline: a single static single-page app. All calculation happens in the browser.

```mermaid
C4Container
    title Target containers — pet-calculator
    Person(owner, "Pet owner", "Cat or dog owner using a calculator")
    System_Boundary(app, "pet-calculator") {
        Container(spa, "Web app (SPA)", "React + TypeScript, Vite", "Forms + results UI; runs calculators in the browser")
        Container(domain, "Calculator domain", "Pure TypeScript", "Pure calculation functions per feature, no I/O")
    }
    Rel(owner, spa, "Enters pet data, reads results", "Browser")
    Rel(spa, domain, "Calls pure functions", "In-process")
```

## Module inventory

| Module | Path | Layers | Wired at | Responsibility |
|---|---|---|---|---|
| app | `src/app/` | shell | `src/main.tsx` (target) | Entry point, App shell, layout, mounting of feature screens |
| features/&lt;feature&gt; | `src/features/<feature>/` | `domain/` (pure TS) → `ui/` (React) | imported by `src/app/App.tsx` (target) | One calculator per feature folder (e.g. `food-calculator`) |
| shared/ui | `src/shared/ui/` | ui | imported by feature `ui/` | Reusable UI primitives (Field, Select, Button, ResultCard…) |
| shared/styles | `src/shared/styles/` | styles | `src/main.tsx` imports `global.css` | Design tokens (CSS variables) + global reset |

## Conventions (cited — the rules a new feature must match)

All anchors are scaffold targets; scaffold is required to create them.

- **Module wiring / registration:** each calculator lives in `src/features/<feature>/` and exposes a single screen component from `ui/index.ts`. `src/app/App.tsx` composes the screens. — `src/app/App.tsx` (target)
- **Layering rule:** `domain/` contains pure functions only. It has no React, no DOM, and no I/O, and it never imports `ui/`. `ui/` calls `domain/`. — ADR-0002
- **Error handling:** domain functions validate their input and return a discriminated result `{ ok: true, value } | { ok: false, errors: FieldError[] }`. They do not throw on user input. The UI renders `errors` next to the fields. — `src/shared/result.ts` (target)
- **IDs:** N/A, because there are no persisted entities.
- **Persistence / DB access:** none. The app is stateless and its state is lost on reload. — ADR-0003
- **Migrations:** none (`migration_tool: ""`); `data-model` is expected to be skipped.
- **Units & numbers:** metric units (kg, kcal, grams). The domain works in raw numbers, and rounding/formatting happens only in `ui/`.
- **Tests:** unit tests are co-located as `*.test.ts` next to `domain/` code. Component tests are `*.test.tsx` next to `ui/` components and use Testing Library (query by role/label, not by class). — `src/app/App.test.tsx` (target smoke test)
- **Inter-module communication:** direct function calls and imports only. Features never import from each other; shared code goes into `src/shared/`.
- **UI / styling:** CSS Modules (`*.module.css`) per component. Colors, spacing, and typography come only from the CSS variables in `src/shared/styles/tokens.css`. — see §Frontend.
- **Formatting / lint:** Prettier defaults; ESLint must be clean in CI.
- **CI:** one GitHub Actions workflow runs `pnpm install --frozen-lockfile`, lint, typecheck, test, and build. — `.github/workflows/ci.yml` (target)

## Datastores

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| — | — | — | None. The app is browser-only and stateless (ADR-0003). |

## Frontend / UI foundation

- **Component library / design system:** an in-repo set of primitives in `src/shared/ui/`. No third-party UI kit is used.
- **Design tokens:** CSS custom properties for colors, spacing, radius, and typography. — `src/shared/styles/tokens.css` (target)
- **Styling approach:** CSS Modules plus tokens. No Tailwind and no CSS-in-JS. — ADR-0001
- **Shared primitives:** created on demand by the first feature (expected: `Field`, `NumberInput`, `Select`, `Button`, `ResultCard`). Later features must reuse them instead of creating new ones.
- **State / data-fetching:** local React state (`useState`) only. There is no global store and no data fetching.
- **Closest UI precedent:** none yet. The first feature (`food-calculator`) sets the precedent.

## Where things live / closest precedents

- A new calculator → `src/features/<slug>/{domain,ui}/`. It is modelled on `src/features/food-calculator/` once that feature ships.
- A new screen / UI component → composed from `src/shared/ui/`, with new shared primitives added there rather than inside the feature.

## Constraints & known tech-debt

- The project is a learning workshop (`docs/idea-brief.md`), so prefer the simplest thing that walks the whole pipeline.
- Browser-only: no backend, no API, no persistence (ADR-0003). Adding any of these needs a new ADR.
- The results are indicative only and the UI must carry a "not veterinary advice" disclaimer (from the idea brief).
- Node 22 via Volta is available locally. The scaffold should pin `engines.node` / `packageManager` in `package.json`.

## Reconciliation with the authored architecture doc

There is no authored architecture doc, so this map is the reference for the target foundation.
