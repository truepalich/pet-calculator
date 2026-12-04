# CLAUDE.md — pet-calculator

A browser-only set of indicative pet calculators (cats and dogs), built as a learning workshop
for the spec-driven pipeline. Source of truth for architecture: `docs/architecture-map.md` and
`docs/adr/`. Roadmap: `docs/roadmap.md`.

## Commands

Toolchain: Node 22 + pnpm 10 (pinned in `package.json` via `packageManager` and `volta`).

| Task       | Command                                                |
| ---------- | ------------------------------------------------------ |
| Install    | `pnpm install` (CI: `pnpm install --frozen-lockfile`)  |
| Dev server | `pnpm dev`                                             |
| Test       | `pnpm test` (Vitest, jsdom) · watch: `pnpm test:watch` |
| Lint       | `pnpm lint`                                            |
| Typecheck  | `pnpm typecheck`                                       |
| Format     | `pnpm format` · check: `pnpm format:check`             |
| Build      | `pnpm build` (`tsc -b && vite build` → `dist/`)        |

CI (`.github/workflows/ci.yml`) runs install → lint → format:check → typecheck → test → build.
All must be green.

## Folder layout

```
src/
  main.tsx              entry point; imports shared/styles/global.css
  app/                  App shell, layout, composes feature screens (App.tsx)
  features/<feature>/   one calculator per folder
    domain/             pure TypeScript calculation + validation
    ui/                 React components; ui/index.ts exports the single screen component
  shared/
    ui/                 reusable UI primitives (Field, NumberInput, Select, Button, ResultCard…)
    styles/             tokens.css (CSS variables) + global.css
    result.ts           Result<T> / FieldError types
  test/setup.ts         Vitest setup (jest-dom matchers, cleanup)
```

## Rules

- **Layering (ADR-0002):** `domain/` is pure — no React, no DOM, no I/O, never imports `ui/`.
  `ui/` calls `domain/`. Features never import from each other; shared code goes to `src/shared/`.
- **Errors:** domain functions validate input and return `Result<T>` from `src/shared/result.ts`
  (`{ ok: true, value } | { ok: false, errors: FieldError[] }`). Never throw on user input; the
  UI renders `errors` next to the fields.
- **No persistence, no backend (ADR-0003):** local React state (`useState`) only. Adding a
  backend, API or storage needs a new ADR.
- **Units:** metric (kg, kcal, grams). Domain works in raw numbers; rounding/formatting only in
  `ui/`.
- **Disclaimer:** results are indicative; UI must show a "not veterinary advice" disclaimer.

## Testing

- Unit tests co-located as `*.test.ts` next to `domain/` code.
- Component tests as `*.test.tsx` next to `ui/` components, using Testing Library — query by
  role/label, never by class name.
- Smoke test: `src/app/App.test.tsx`.

## Styling

- CSS Modules (`*.module.css`) per component. No Tailwind, no CSS-in-JS (ADR-0001).
- Colors, spacing, radius and typography come only from CSS variables in
  `src/shared/styles/tokens.css`.
- Reuse primitives from `src/shared/ui/` before creating new ones; new primitives go there, not
  inside a feature.

## Formatting

Prettier defaults; ESLint (typescript-eslint, react-hooks, react-refresh) must be clean.
