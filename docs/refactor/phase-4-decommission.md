# Phase 4 — Decommission Spoonacular Stack + Final QA

**Status:** ✅ Completed — code decommission + legacy DB tables/enums dropped (2026-12-26, after full backup and explicit user approval).

## Completion notes (2026-12-26)

- Deleted legacy routes (`generateMealPlan`, `searchRecipe`, `recipes/**`, `user/recipes`, `meal-plans/**`), legacy recipe UI/components, dead dashboard modals/cards, `MealDrawer`, `mealPlanClient.ts`, legacy tests, `prisma/clean-db.ts`, and empty `scripts/`.
- Stripped `src/lib/api.ts` to user helpers; cleaned `proxy.ts`, `next.config.ts` (Spoonacular hosts removed; Wikimedia kept for meal visuals), `jest.setup.ts`, Prisma mock, meal-plans types/README.
- Pruned schema to `User`, `UserPreference`, `Progress`, `MealEntry`, `ExercisePlan`, `ExercisePlanItem`; regenerated `src/generated/prisma` (committed).
- Updated `/api/user/export` + settings test to drop `UserRecipe`; export now includes exercise plans.
- Safety fixes from reconciliation audit: `/api/users` now derives identity from Clerk auth (ignores client `clerkId` mismatches), profile/preferences writes invalidate user cache, dashboard honors `weekStartDay` with bounded streak query, parse route maps 502/504/500 correctly, exercise metadata edits preserve completion, composer transcript keeps question text, meal visual lookup validates exact wiki hosts + deadline, cache TTL reduced to 1h.
- **DB cleanup (2026-12-26):** with explicit user approval, took a full JSON backup of all public tables
  (including schema column metadata + enums) to
  `/Users/amankumarverma/Code/thrive-backups/legacy-drop-20261226-180443/pre-drop-backup.json` (mode 600), then
  dropped legacy tables `MealDish`, `MealPlanItem`, `MealPlan`, `RecipeIngredient`, `UserRecipe`,
  `ExercisePlanItem` (old capitalised table), `recipes`, and enum types `RecipeDifficulty` /
  `RecipeSourceType` from the Neon Postgres database.
- **Remaining tables verified unchanged:** `User` (3), `UserPreference` (3), `Progress` (6),
  `MealEntry` (4), `exercise_plans` (7), `exercise_plan_items` (54), `_prisma_migrations` (1).


**Goal:** Delete all legacy recipe/Spoonacular code, prune the schema of unused models, clean config/sidebar/breadcrumbs/tests, and verify the final product.

**Depends on:** Phase 3 merged (no active UI imports legacy files; old models no longer queried by active routes).

**Owns (deletions + edits):**
- Delete API dirs/routes
- Delete recipe UI + dead dashboard components + legacy client
- Edit `src/lib/api.ts`
- Prune `prisma/schema.prisma` + regenerate `src/generated/prisma/**`
- Edit `src/proxy.ts`, `next.config.ts`, `src/components/app-sidebar.tsx`, `src/app/breadcrumb-wrapper.tsx`, `tests/jest.setup.ts`, `README.md`
- Delete old tests and placeholder pages (per Phase 0 decision)

**Does not touch:** `.env.local.example` (Phase 2 owns), `package.json`, `/api/meals/**`, `src/lib/mealsClient.ts`, `src/components/meals/**`.

## Steps

### 1. Delete old API routes

```text
src/app/api/generateMealPlan/
src/app/api/searchRecipe/
src/app/api/recipes/                 (entire dir incl. [id], [id]/videos)
src/app/api/user/recipes/
src/app/api/meal-plans/              (entire dir: current, update-meal, swap-meals, [id]/swap stub, debug)
```

### 2. Delete recipe/legacy UI and dead components

```text
src/app/recipe/                      (whole dir incl. page.tsx, page_new.tsx, page_old.tsx, loading.tsx)
src/components/recipe/               (RecipeDetailsHeader, RecipeIngredients, RecipeInstructions, RecipeVideoSection)
src/components/recipe-search.tsx
src/components/recipe-modal.tsx
src/app/dashboard/saved-recipes/
src/components/dashboard/MealSwapModal.tsx
src/components/dashboard/MealDetailModal.tsx
src/components/dashboard/MealPlanCard.tsx
src/components/dashboard/MealDropIndicator.tsx
src/components/dashboard/meal-plans/MealDrawer.tsx
src/lib/mealPlanClient.ts
```

> Delete `MealSwapModal.tsx`, `MealDetailModal.tsx`, `MealPlanCard.tsx`, `MealDrawer.tsx`, and `mealPlanClient.ts` **in the same commit** — they reference each other and `getRecipes`/`MealPlanItem`; partial deletion breaks `tsc` even though nothing imports them.

Placeholder pages (per Phase 0 decision; default):
```text
src/app/dashboard/exercise-plans/
src/app/dashboard/saved-exercises/
src/app/dashboard/notifications/
```
Keep `progress-tracker`, `profile`, `settings` for now (static shells).

### 3. Strip `src/lib/api.ts`

- Remove all recipe/generate/user-recipe helpers and types: `Recipe`, `RecipeDetail`, `RecipeSearchParams`, `RecipeSearchResponse`, `MealPlan`, `MealPlanItem`, `MealPlanRequest`, `MealPlanConstraints`, `UserRecipe`, `searchRecipes`, `getRecipeDetails`, `generateMealPlan`, `getUserMealPlans`, `addUserRecipe`, `removeUserRecipe`, `getUserRecipes`, and recipe interfaces (`RecipeIngredient`, `RecipeInstruction`, `Nutrition`, etc.).
- Keep only user identity helpers used by shell: `UserData`, `createOrUpdateUser`, `getUserByClerkId` (plus anything `UserCheck`, `DashboardHeader`, `UserSyncProvider`, `onboarding` import). Verify with:
  ```bash
  grep -rn "@/lib/api" src --include=*.ts --include=*.tsx
  ```

### 4. Prune `prisma/schema.prisma`

- Remove models: `Recipe`, `RecipeIngredient`, `UserRecipe`, `MealPlan`, `MealPlanItem`, `MealDish`.
- Remove enums: `RecipeSourceType`, `RecipeDifficulty`.
- On `model User`: remove `mealPlans`, `userRecipes`, `recipes` relation fields; keep `progress`, `preferences`, `mealEntries`, `sex` (and all scalar fields).
- Keep: `User`, `UserPreference`, `Progress`, `MealEntry`.
- Regenerate + push (destructive — backup from Phase 0 should exist):
  ```bash
  npx prisma generate
  npx prisma db push
  git add prisma/schema.prisma src/generated/prisma
  ```

### 5. Config + shell cleanup

- `src/proxy.ts`:
  - Remove protected/redirect patterns for deleted routes (`/saved-recipes`, `/exercise-plans`, `/saved-exercises`, `/notifications`, `/api/generateMealPlan`, `/api/meal-plans`).
  - Keep `/dashboard(.*)` protection. `/api/meals(.*)` routes check `auth()` internally; optionally add to protected list for clarity.
- `next.config.ts`: remove `img.spoonacular.com` and `spoonacular.com` from `images.remotePatterns`. Keep others still used by UI (`randomuser.me`, `lh3.googleusercontent.com`, `images.unsplash.com` if referenced).
- `src/components/app-sidebar.tsx`:
  - Nav items become: **Dashboard** (`/dashboard`), **Meal Plans** (`/dashboard/meal-plans`). Remove Saved Recipes, Exercise Plans, Saved Exercises links; remove Notifications link from footer.
  - Keep Profile link, Theme dropdown, Settings link.
- `src/app/breadcrumb-wrapper.tsx`: remove recipe-route branch and `/api/recipes/${recipeId}` fetch; keep dashboard breadcrumbs.
- `tests/jest.setup.ts`: remove `SPOONACULAR_API_KEY` assignment.
- Delete obsolete tests (they import deleted routes):
  ```text
  tests/recipeRoute.test.ts
  tests/searchRoute.test.ts
  tests/recipes_and_mealplan.test.ts
  ```
- Update `README.md`: describe conversational meal logger, new env vars (`OPENCODE_API_KEY`, `OPENCODE_MODEL`), setup (`prisma generate`, `db push`), remove Spoonacular references/screenshots that no longer apply (or leave screenshots if desired).

### 6. Cleanup/mock follow-ups

- `tests/mocks/prisma.ts`: remove old `recipe` mocks if unused by remaining tests; keep `user` and `mealEntry` mocks.
- Check no dead imports remain:
  ```bash
  grep -rn "spoonacular\|SPOONACULAR\|MealPlanItem\|MealDish\|cachedRecipe\|getRecipes\|mealPlanClient\|RecipeSearch\|/api/recipes\|/api/meal-plans\|/api/generateMealPlan\|/api/searchRecipe\|/api/user/recipes\|src/components/recipe" src tests next.config.ts README.md .env.local.example --include=*.ts --include=*.tsx --include=*.md --include=*.json | grep -v "src/generated/prisma"
  ```
  Expect zero hits (except historical docs if intentionally kept).

### 7. Final close-out gates

```bash
npx prisma generate
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Manual QA per [`README.md`](./README.md) "Final product QA": run the 6-step journey:
1. `/dashboard` loads today's timeline + remaining calories/macros + **+ Log meal**.
2. Tap **+** → composer opens.
3. Type/dictate meal → preview card with ingredients/macros/assumptions.
4. 1–2 clarify turns update preview; editable assumptions work.
5. **Add** commits dated/timestamped entry to timeline + weekly grid; totals animate.
6. Weekly view / chart / streak reflect completed entries; edit + delete + completed toggle all persist after refresh.

## Acceptance

- Zero references to deleted Spoonacular/recipe code in `src/` (outside regenerated Prisma, which no longer contains old models).
- `tsc`, `lint`, `test`, `build` green.
- 6-step journey verified manually.
- Sidebar and dashboard present only v1 meal-logging surfaces (profile/settings static shells remain).
