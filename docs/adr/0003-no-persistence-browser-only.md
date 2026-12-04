---
status: Accepted
date: 2026-12-04
decision-makers: Stanislav Tytarenko
---

# ADR-0003 — Persistence: none; browser-only, stateless

## Context and Problem Statement

The idea brief fixes the first pass as web UI only, with no saved data (`docs/idea-brief.md` §5). We need to decide whether the foundation includes any backend, datastore, or migration tooling.

## Decision Drivers

- The shortest learning loop.
- An owner decision: no backend and no persistence in the first pass.

## Considered Options

1. No persistence and no backend: a static SPA where all calculation happens in the browser.
2. Saved pet profiles in browser storage (localStorage).
3. A backend API with a database.

## Decision Outcome

Chosen: **option 1** (owner decision in the interview; confirmed in survey).

### Consequences

- Good: no migration tool, no IDs, and no API, so the skeleton is minimal.
- Bad: the `data-model` and `api` pipeline stages will be skipped or near-empty for the first features. This is an accepted workshop tradeoff.
- Bad: users lose their inputs on reload.
- Follow-up: introducing option 2 or 3 later requires a new ADR that supersedes this one.
