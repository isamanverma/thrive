# Meal Plans Components

Components for the daily/weekly meal timeline backed by `MealEntry` (`/api/meals`).

## Components

- **`MealPlanHeader`** — date navigation, Day/Multi-Day switch, **Log meal** button
- **`WeeklyStatsCard`** — average daily calories/macros over the visible week
- **`WeeklyMealGrid`** / **`MealTypeRow`** / **`MealSlotCard`** — weekly view; day columns × meal type rows, showing entry summaries and opening the composer for a slot
- **`DailyMealGrid`** / **`MealItem`** — daily timeline; entries grouped by meal slot with toggle/edit/delete actions and add buttons
- **`NutritionSummary`** — daily radar/macro bars/insights driven by `entry.macros` and profile targets
- **`WeeklyMacroChart`** — protein/carbs/fat per day from `MealEntry.macros`
- **`DailyStatsCard`** / **`DateNavigation`** — kept helpers

## State / Data

- **`hooks/useMealPlanData.ts`** — fetches the visible week with `fetchMeals`, groups entries by day/slot, computes daily/weekly stats against targets, and exposes `refresh`, `updateEntry`, `deleteEntry`, `navigateDate`.
- **`types.ts`** — `MealEntryView`, `WeeklyMeals` (`dayIndex -> slot -> MealEntryView[]`), stats shapes, plus legacy `Dish`/`DISH_UNITS` needed by the untouched `MealDrawer` until Phase 4 removes it.
- **`index.ts`** — barrel exports (`MealDrawer` export removed; file left for Phase 4 deletion).

## Notes

- Drag/drop slot swapping and debounced whole-week saving were removed; every mutation is a `MealEntry` create/patch/delete with cache invalidation.
- `MealComposerModal` (from `src/components/meals`) is mounted by `app/dashboard/meal-plans/page.tsx` instead of `MealDrawer`.
