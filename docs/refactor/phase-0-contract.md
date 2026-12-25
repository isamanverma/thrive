# Phase 0 — Contract Sign-off and Prep

**Goal:** Freeze the contract and set up a safe workspace. No runtime code changes.

**Status:** ✅ Completed 2026-12-24 on branch `refactor/conversational-meal-log`.

**Depends on:** nothing.

**Owns:** `docs/refactor/**` only.

## Decisions locked

- **Branch:** `refactor/conversational-meal-log` (created from `main`, baseline work committed as `39f9771`).
- **LLM provider (Phase 2):** **OpenCode inference API** (OpenCode Go endpoint `https://opencode.ai/inference/go/openai/v1`) via the official **`openai` npm SDK** (configured with `baseURL`, custom `defaultHeaders` `x-opencode-session: ses_<uuid>` / `User-Agent: my-coding-agent/1.0`, JSON object mode + validation/retry, `reasoning_effort: "none"`). Env: `OPENCODE_API_KEY`, `OPENCODE_MODEL` (currently `iceman-contributor-free`), base URL via `OPENCODE_BASE_URL` or `OPENAI_BASE_URL`.
- **Visuals v1:** `visualMode: "none"`. Schema/UI reserve the visual slot; sketch/photo deferred.
- **Targets:** Mifflin-St Jeor + activity factor + goal adjustment + fallback (see contract).
- **Placeholder pages (Phase 4):** delete exercise-plans, saved-exercises, notifications; keep progress-tracker, profile, settings as static shells.
- **Referenced screenshots:** captured in [`ui-reference.md`](./ui-reference.md); contract amended with `Ingredient.calories?` and `ClarifyOption`.

## Steps

- [x] **1. Clean the working tree.** Pre-existing uncommitted work committed on the branch (`chore: checkpoint dashboard and redis cache work before refactor`).
- [x] **2. Read and sign off** [`meal-entry-contract.md`](./meal-entry-contract.md).
- [x] **3. Pick LLM provider:** OpenCode inference API via `openai` SDK using OpenCode Go base URL (`OPENAI_BASE_URL=https://opencode.ai/inference/go/openai/v1`), model `iceman-contributor-free` (details above).
- [x] **4. Backup the database.** `pg_dump` failed (server PostgreSQL 17.12 vs local `pg_dump` 14.22), so backed up via Prisma JSON export:
  - File: `/Users/amankumarverma/Code/thrive-backups/backup-pre-refactor-2026-12-24.json` (outside repo)
  - Rows: user 2, userPreference 2, userRecipe 0, mealPlan 39, mealPlanItem 7, mealDish 8, progress 6, recipe 11, recipeIngredient 55
- [x] **5. Decide placeholder pages** (default accepted above).
- [x] **6. Add local LLM key:** `OPENCODE_API_KEY`, `OPENCODE_MODEL=iceman-contributor-free`, and `OPENAI_BASE_URL=https://opencode.ai/inference/go/openai/v1` are set in local `.env` (not committed). `.env.local.example` matches.
  - `iceman-contributor-free` requires enabling *"Allow paid endpoints that train on request data"* in OpenCode console privacy settings; until then, `OPENCODE_MODEL=hy4-flash` works on the same base URL. `reasoning_effort: "none"` is required for reasoning models so output tokens are not consumed by reasoning.

## Done when

- Branch created; dirty work committed.
- Contract reviewed and decisions recorded.
- Database backup taken.
- Baseline checks run on branch:
  - `npx tsc --noEmit` ✅
  - `npm test` ✅ (5/5) — fixed stale `meal-plans/current` mock/assertion
  - `npm run lint` ✅ (0 errors, warnings only) — migrated `eslint.config.mjs` to Next 16 flat config and fixed 4 pre-existing lint errors
  - `npm run build` ✅
- Baseline cleanup committed separately before Phase 1 starts.

## Notes

- Backup restore: the JSON backup contains all table rows keyed by model name (`tables.user`, `tables.mealPlan`, etc.). Restore with a small Prisma seed script if ever needed.
- `pg_dump` mismatch: server is PostgreSQL 17.12 and local `pg_dump` is 14.22. If a SQL dump is required later, install `postgresql@17` (`brew install postgresql@17`) and rerun `pg_dump`.
