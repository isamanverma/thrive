# Phase 0 — Contract Sign-off and Prep

**Goal:** Freeze the contract and set up a safe workspace. No runtime code changes.

**Status:** ✅ Completed 2026-12-24 on branch `refactor/conversational-meal-log`.

**Depends on:** nothing.

**Owns:** `docs/refactor/**` only.

## Decisions locked

- **Branch:** `refactor/conversational-meal-log` (created from `main`, baseline work committed as `39f9771`).
- **LLM provider (Phase 2):** **OpenCode inference API** (OpenAI-compatible chat completions). Endpoint: `https://opencode.ai/inference/openai/v1/chat/completions`; env `OPENCODE_API_KEY`, `OPENCODE_MODEL` (default `hy4-flash-free`), optional `OPENCODE_BASE_URL`. No SDK dependency — plain `fetch`.
- **Visuals v1:** `visualMode: "none"`. Schema/UI reserve the visual slot; sketch/photo deferred.
- **Targets:** Mifflin-St Jeor + activity factor + goal adjustment + fallback (see contract).
- **Placeholder pages (Phase 4):** delete exercise-plans, saved-exercises, notifications; keep progress-tracker, profile, settings as static shells.
- **Referenced screenshots:** captured in [`ui-reference.md`](./ui-reference.md); contract amended with `Ingredient.calories?` and `ClarifyOption`.

## Steps

- [x] **1. Clean the working tree.** Pre-existing uncommitted work committed on the branch (`chore: checkpoint dashboard and redis cache work before refactor`).
- [x] **2. Read and sign off** [`meal-entry-contract.md`](./meal-entry-contract.md).
- [x] **3. Pick LLM provider:** OpenCode inference API, model `hy4-flash-free` (details above).
- [x] **4. Backup the database.** `pg_dump` failed (server PostgreSQL 17.12 vs local `pg_dump` 14.22), so backed up via Prisma JSON export:
  - File: `/Users/amankumarverma/Code/thrive-backups/backup-pre-refactor-2026-12-24.json` (outside repo)
  - Rows: user 2, userPreference 2, userRecipe 0, mealPlan 39, mealPlanItem 7, mealDish 8, progress 6, recipe 11, recipeIngredient 55
- [x] **5. Decide placeholder pages** (default accepted above).
- [x] **6. Add local LLM key:** `OPENCODE_API_KEY` and `OPENCODE_MODEL=hy4-flash-free` are set in local `.env` (not committed). `.env.local.example` is updated in Phase 2.
  - Live check on 2026-12-24: the key authenticates (`GET /inference/openai/v1/models` → 200, 145 models), but free-tier chat models (`hy4-flash-free` etc.) return `429 FreeUsageLimitError` from external clients — OpenCode free models only work inside the OpenCode app; paid models or OpenCode Go are required for external API calls. The wrapper surfaces this error cleanly.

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
