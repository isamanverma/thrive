# Phase 3 — UI Pivot to `MealEntry`

**Goal:** Rewire the dashboard and meal-planning UI to read/write `MealEntry` via `/api/meals` and mount the Phase 2 composer. At the end of this phase the 6-step user journey works end-to-end. Old Spoonacular files remain on disk but are no longer imported by active pages.

**Status:** ✅ Completed 2026-12-25 (dashboard + meal planner now use `MealEntry`/`/api/meals`; legacy files left in place for Phase 4).

**Depends on:** Phase 1 (APIs + `mealsClient`) and Phase 2 (composer).

## Completion notes (2026-12-25)

- `GET /api/dashboard/overview`: queries `prisma.mealEntry` (date range), returns `todayMeals` with full `MealEntryView` + `name/type/image/calories` aliases, `weeklyData` from completed entries, `stats.targets` from `computeTargets`, `mealCompletionRate`, `caloriesConsumedToday`, `caloriesRemaining`, and streak from completed entry dates; retains versioned Redis cache and no longer references `mealPlan`/`MealDish`/`Recipe`.
- `useDashboardData`: `DashboardStats.targets`, `toggleMeal` persists via `PATCH /api/meals/[id]` with optimistic toggle + silent refetch, `removeMeal` persists via `DELETE /api/meals/[id]`.
- Dashboard page: prominent **Log meal** buttons (top + mobile FAB), `MealComposerModal` mounted for create/edit, `MealCard` rewritten with check/edit/delete actions and no `/recipe` links, targets passed to `DailyProgressPanel`. Exercise placeholder still dummy (later phase).
- Meal planner: `useMealPlanData` fetches week via `fetchMeals` and groups entries by day/slot; no debounced week-save, swap, or dish mutations. Weekly grid + daily grid render `MealEntryView[]`; header has **Log meal**; daily entries support toggle/edit/delete via API; `MealComposerModal` replaces `MealDrawer`; `NutritionSummary`/`WeeklyMacroChart` read `entry.macros` and `stats.targets`.
- `MealDrawer.tsx` file / `mealPlanClient` / legacy routes untouched and still compile until Phase 4.
- Added `tests/dashboardOverview.test.ts` (auth/404/400, MealEntry aggregation, targets, weeklyData, streak, Redis cache). Gate: `tsc` ✅, `lint` ✅ 0 errors, `tests` ✅ **7 suites / 58 tests**, `build` ✅.

**Owns (edit):** existing dashboard/meal-plan UI + overview route
- `src/app/api/dashboard/overview/route.ts`
- `src/hooks/useDashboardData.ts`
- `src/components/dashboard/MealCard.tsx`
- `src/components/dashboard/DailyProgressPanel.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/dashboard/meal-plans/page.tsx`
- `src/components/dashboard/meal-plans/**` (all existing files except deleting `MealDrawer.tsx` itself — leave the file for Phase 4; just stop importing/exporting it)

**Does not touch:** Phase 1/2 files (only import them), `src/lib/api.ts`, `mealPlanClient.ts`, `prisma/schema.prisma`, `proxy.ts`, `next.config.ts`, sidebar, recipe pages (Phase 4 removes).

**Recommended order:** backend overview → hooks → dashboard → meal-plans.

## Steps

### 1. Dashboard overview route — `src/app/api/dashboard/overview/route.ts`

- Keep `GET /api/dashboard/overview?date=YYYY-MM-DD&weekStartDay=1` endpoint name + Redis cache pattern (`dashboard:overview:${userId}:${date}:v${version}`).
- Replace all `mealPlan` / `mealPlanItems` / `dishes` / `cachedRecipe` queries with `prisma.mealEntry.findMany` for the requested week (`from`/`to` date keys via `mealDate.weekRange`).
- `todayMeals`: entries where `date === targetDateKey` mapped to:
  `{ id, name: title, type: capitalize(slot) as "Breakfast"|"Lunch"|"Dinner"|"Snack", image: visualUrl ?? "", completed, calories: macros.calories }` (no `spoonacularId`).
- `targets = computeTargets(user)`.
- `weeklyData`: 7 days from week start, each day `{ day, date, caloriesConsumed, weight }` where `caloriesConsumed` = sum of **completed** entries' `macros.calories` for that date; `weight` from `Progress` row for that date if one exists (else null). Do not require `Progress` to drive nutrition.
- `stats`:
  - `caloriesTarget: targets.calories`
  - `totalCaloriesToday`: sum of all today entries' `macros.calories`
  - `caloriesConsumedToday`: sum of today **completed** entries
  - `caloriesRemaining`: `Math.max(0, targets.calories - caloriesConsumedToday)`
  - `mealCompletionRate`: completed entries / total entries today (rounded %)
  - `streakDays`: consecutive days ending today/yesterday with ≥1 **completed** entry (use date keys from entries passed in; UTC-safe).
- Keep response keys compatible with `useDashboardData` as much as possible; add `user.targets = targets` and `stats.caloriesTarget` and `stats.targets` (choose one — use `stats.targets: MacroTargets`; keep old `stats.totalCaloriesToday` for compatibility).

### 2. `useDashboardData` — `src/hooks/useDashboardData.ts`

- Types: remove `spoonacularId`; `DashboardStats` gains `targets: MacroTargets`; keep `caloriesConsumedToday` etc.
- `toggleMeal(id)`:
  - Optimistically flip `completed` in state.
  - `PATCH /api/meals/${id}` with `{ completed: next }`.
  - On failure: revert state and refresh.
  - On success: call `refetch()` (or update totals from response) so targets/remaining/streak stay accurate.
- Add optional `deleteMeal(id)` helper calling `DELETE /api/meals/${id}` + `refetch()` for entry delete (used by `MealCard` menu).
- Keep fetch `GET /api/dashboard/overview?date=YYYY-MM-DD` using local date key (`mealDate` client-safe formatting e.g. `${y}-${m}-${d}`).

### 3. `MealCard` + `DailyProgressPanel` + dashboard page

- `MealCard.tsx`:
  - Props use `DashboardMeal` shape (`id`, `name`, `type`, `image`, `completed`, `calories`).
  - Remove `/recipe/${spoonacularId}` navigation entirely. Make card body toggle `completed` (check icon / ring) or open a lightweight menu for edit/delete.
  - Keep visual styling; `image` may be empty (show placeholder icon).
- `DailyProgressPanel.tsx`:
  - Keep props; `caloriesTarget` now comes from `data.stats.targets.calories`.
- `src/app/dashboard/page.tsx`:
  - Import `MealComposerModal` from `@/components/meals/MealComposerModal`.
  - Add **prominent `+ Log meal`** primary button near header (and/or floating action button) → opens composer for today with no slot preset (or infer slot by current hour: <11 breakfast, <15 lunch, <18 snack, else dinner).
  - Pass `caloriesConsumed` (completed today entries), `caloriesTarget={data.stats.targets.calories}`.
  - After composer commit: close modal, `refetch()` dashboard, optionally optimistic add.
  - `toggleMeal(meal.id)` passes through to hook (persisted).
  - Keep `dummyExercises` unchanged for now (exercise is a later phase) or pass zeros; v1 is meals-only.
  - Remove/replace any link to old recipe pages.

### 4. Rebuild meal-plans module for `MealEntry`

Files in `src/components/dashboard/meal-plans/`:

- `types.ts`:
  - Replace `Dish`/`MealPlanItem` shapes with `MealEntryView` (from `@/lib/mealsClient` or contract).
  - `WeeklyMeals = Record<number, Partial<Record<MealType, MealEntryView[]>>>` (arrays, multiple entries per slot).
  - `WeeklyStats`/`DailyStats` use `macros` sums; `DailyStats` gains `targets: MacroTargets` (or numbers from contract).
  - Remove drag/drop types (`DraggedItem`, `DropZone`) if unused.
- `hooks/useMealPlanData.ts`:
  - Use `fetchMeals(from, to)` from `@/lib/mealsClient` for the visible week (compute from/to via client date helpers; honor `weekStartDay`/`dayCount` from `useUserPreferences`).
  - Prefetch adjacent weeks like today.
  - Compute `weeklyStats`/`dailyStats` by summing entries' `macros` (matches selected day index) vs `targets`.
  - Remove debounced `saveMealPlan`, `updateMealDishes`, `swapMeals`, optimistic swap, `MealPlanItem` logic.
  - Expose `entriesByDay`/`weeklyMeals`, `weekTotals`, `targets`, `refresh()`, `updateEntry` (PATCH), `deleteEntry` (DELETE), loading/refresh states.
  - Keep `isLoading`/`isRefreshing` states so page skeleton works.
- `MealPlanHeader.tsx` / `DateNavigation.tsx`:
  - Remove "Regenerate" action (no generator).
  - Add **+ Log meal** button calling parent `onLogMeal` prop (opens composer for selected date/slot).
  - Date nav keeps prev/next week + daily/weekly toggle as-is.
- `WeeklyMealGrid.tsx`, `MealTypeRow.tsx`, `MealSlotCard.tsx`, `MealItem.tsx`:
  - Remove all drag/drop props/handlers and `swapMeals` wiring.
  - Each cell renders the list of `MealEntryView` for that day/slot (title, time `HH:mm`, calories, completed state). Click entry → toggle completed or open composer in edit mode (`editingId`); click empty area / `+` in cell → open composer prefilled with `date` + `slot`.
  - `MealItem` displays entry title/calories/time; no `/recipe/` links.
- `DailyMealGrid.tsx`:
  - Render day's entries by meal type; **Add dish/meal** buttons open composer prefiltered with date+slot.
  - Barrel `index.ts`: remove `MealDrawer` export (leave `MealDrawer.tsx` file untouched for Phase 4). Keep other exports.
- `WeeklyStatsCard.tsx`, `DailyStatsCard.tsx`, `NutritionSummary.tsx`, `WeeklyMacroChart.tsx`:
  - Replace `resolveNutrientAmount(dish.nutrition)` / `Dish` loops with `entry.macros` sums.
  - `NutritionSummary` targets come from `targets` prop (from API) rather than hardcoded `MACRO_TARGETS`; keep `MACRO_TARGETS` only as fallback.
  - `WeeklyMacroChart` uses weekly totals from entries.
- `src/app/dashboard/meal-plans/page.tsx`:
  - Remove `MealDrawer` import/state (`drawerOpen`, `drawerDishes`, etc.).
  - Use `MealComposerModal` for create (`open` + `date` + `slot`) and edit (`initialDraft` + `editingId`).
  - `onCommitted` → refresh hook data.
  - Entry actions: toggle completed (PATCH), delete (DELETE), edit (open composer with entry fields).
  - Keep keyboard navigation for dates.

### 5. Check all references

```bash
grep -rn "MealPlanItem\|MealDish\|cachedRecipe\|getRecipes\|fetchCurrentMealPlan\|updateMealDishesAPI\|swapMealsAPI\|/recipe/\|/api/meal-plans\|/api/generateMealPlan\|/api/searchRecipe\|/api/recipes\|spoonacular" src --include=*.ts --include=*.tsx | grep -v generated
```

Expected remaining hits only in files Phase 4 will delete/clean (`src/app/api/...` old routes, `src/app/recipe/`, `src/components/recipe*`, `src/components/dashboard/MealSwapModal.tsx`, `MealDetailModal.tsx`, `MealPlanCard.tsx`, `MealDropIndicator.tsx`, `src/components/dashboard/meal-plans/MealDrawer.tsx`, `src/lib/mealPlanClient.ts`, `src/lib/api.ts`, `src/app/breadcrumb-wrapper.tsx`, `src/app/dashboard/saved-recipes/`, old placeholder pages). No active dashboard/meal-plans page or hook should reference them.

## Verify

```bash
npx tsc --noEmit && npm run lint && npm test && npm run build
```

Manual journey:
1. `/dashboard` → sees today's timeline/entries, remaining calories from targets, **+ Log meal**.
2. Tap **+** → composer opens → create entry → appears on today's timeline; totals update.
3. Open `/dashboard/meal-plans` → weekly grid shows entry in correct day/slot; click slot/empty → composer prefilled; edit/toggle/delete works.
4. Toggle completed on `/dashboard` persists after refresh.

**Acceptance:** full 6-step journey works; no active page imports old recipe/meal-plan APIs.
