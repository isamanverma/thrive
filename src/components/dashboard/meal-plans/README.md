# Meal Plans Components

Components for the daily/weekly meal timeline backed by `MealEntry` (`/api/meals`).

## Components

- **`MealPlanHeader`** — date navigation, Day/Multi-Day switch, **Log meal** button
- **`WeeklyStatsCard`** — average daily calories/macros over the visible week
- **`WeeklyMealGrid`** / **`MealTypeRow`** / **`MealSlotCard`** — multi-day grid; day columns × meal type rows. Each day/slot cell is **one draggable visual card**. Entries in that slot are listed over full-bleed card artwork, with a single slot calorie total. Drag the whole card to another day/slot to move and stack it; right-click or use the card's `…` menu to Duplicate, Edit, or Delete the card. Touch devices use long-press on the grip to drag. Slot totals and daily/weekly nutrition update from the full card.
- **`MealCardArt`** — full-bleed card artwork: uses the entry's `visualUrl` when available, otherwise requests one lazily via `POST /api/meals/[id]/visual`; while loading or when no food photo exists it renders a generic food illustration fallback.
- **`DailyMealGrid`** / **`MealItem`** — wide horizontal day timeline (xl+): four meal lanes across a shared 6 AM–10 PM time ruler (2-hour gridlines); each logged meal sits on its lane at its actual timestamp, and empty lanes show an inline dashed add stop at their natural meal time. Below xl it falls back to a stacked compact card list. Cards carry toggle/edit/delete actions
- **`NutritionSummary`** — daily radar/macro bars/insights driven by `entry.macros` and profile targets
- **`WeeklyMacroChart`** — protein/carbs/fat per day from `MealEntry.macros`
- **`DailyStatsCard`** / **`DateNavigation`** — kept helpers

## State / Data

- **`hooks/useMealPlanData.ts`** — fetches the visible week with `fetchMeals`, groups entries by day/slot, computes daily/weekly stats against targets, and exposes `refresh`, `updateEntry`, `deleteEntry`, `deleteEntries`, `duplicateSlot` (optimistic copies via `POST /api/meals/[id]/duplicate`), `moveSlot` (optimistic whole-card move via `PATCH /api/meals/[id]`), and `navigateDate`. Persists `viewMode`, `currentDate`, `rangeStart`, and `rangeEnd` to `localStorage` (`thrive:meal-plans-view-state`) so leaving the page (e.g. Meal Plans → Dashboard → back) restores the same Day/Multi-Day view and date range.
- **`mealPlanMutations.ts`** — pure helpers for locating, sorting, and planning whole-card duplicate/move updates in the grouped `WeeklyMeals` state.
- **`src/lib/mealVisual.ts`** — universal dish-image lookup: normalizes a meal title into progressively simpler search phrases, searches Wikipedia page images (with a non-food relevance filter), and caches both hits and misses in memory + Redis. `POST /api/meals/[id]/visual` persists the resolved URL to `MealEntry.visualUrl` so later loads don't need another lookup.
- **`types.ts`** — `MealEntryView`, `WeeklyMeals` (`dayIndex -> slot -> MealEntryView[]`), `MealDropTarget`, stats shapes, plus legacy `Dish`/`DISH_UNITS` needed by the untouched `MealDrawer` until Phase 4 removes it.
- **`index.ts`** — barrel exports (`MealDrawer` export removed; file left for Phase 4 deletion).

## Notes

- Multi-day drag/drop moves the **whole day/slot card**: drop on any day/slot appends all entries in the card to the target card and empties the source. Dropping onto the source slot is a no-op.
- Card images are automatic: existing `visualUrl` wins; otherwise the card calls the visual endpoint once, gets a matched food photo, and persists it. If lookup fails, the fallback illustration stays. No per-dish code is needed for new meals.
- Duplicate creates a full copy of every entry in the card in the same slot via `POST /api/meals/[id]/duplicate`; the card stays one unit, its calorie/macro totals double, and the copy is appended in the same day/slot.
- For a card with multiple entries, Edit and Delete open submenus listing each meal; Delete also offers "Delete whole card".
- Multi-day defaults to the full week on desktop and a **3-day window on phone viewports** (< 768px) that includes the current day and stays inside the current week (e.g. Fri–Sun when today is Saturday). Manual date-range selections are preserved, and old persisted default ranges are migrated to this window on phone.
- Mutations are optimistic and rolled back with an error banner if the API call fails. The grid is disabled while a refresh/mutation is in flight.
- `MealComposerModal` (from `src/components/meals`) is mounted by `app/dashboard/meal-plans/page.tsx` instead of `MealDrawer`.
