# Tracker — food-calculator

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Encode the published factor table, its lookup and the reference constants | domain | Stanislav Tytarenko | S | — | done | COMMIT |
| T2 | Derive the offered options and dependent-choice clearing | domain | Stanislav Tytarenko | S | T1 | done | COMMIT |
| T3 | Parse and range-check the raw weight text | domain | Stanislav Tytarenko | S | T1 | done | COMMIT |
| T4 | Calculate the amounts behind one domain entry point | domain | Stanislav Tytarenko | M | T1, T2, T3 | done | COMMIT |
| T5 | Round and format the result values | ui | Stanislav Tytarenko | S | — | done | COMMIT |
| T6 | Build shared Field, NumberInput, Select, Button | ui | Stanislav Tytarenko | M | — | done | COMMIT |
| T7 | Build shared ResultCard and Disclaimer | ui | Stanislav Tytarenko | S | — | done | COMMIT |
| T8 | Build the FoodCalculator form | ui | Stanislav Tytarenko | M | T2, T4, T6 | done | COMMIT |
| T9 | Show the result, disclaimer and source credit | ui | Stanislav Tytarenko | M | T5, T7, T8 | done | COMMIT |
| T10 | Wire FoodCalculator into the app shell | wiring | Stanislav Tytarenko | S | T9 | done | COMMIT |
| T11 | Record the pipeline artefact trail | docs | Stanislav Tytarenko | S | — | done | COMMIT |

**Total:** 11 tasks, ~5 person-days (S ≈ 0.25–0.5 d, M ≈ 0.5–1 d).
