# Meal Plans Components

Components for the daily/weekly meal timeline backed by `MealEntry` (`/api/meals`).

## Components

- **`MealPlanHeader`** — date navigation with **Today** beside the calendar picker, Day/Multi-Day switch, **Log meal** button, and a Day actions `…` menu in Day view for copy/paste single day. Pressing `T` returns to today in either view.
- **`WeeklyStatsCard`** — average daily calories/macros over the visible range (eaten entries only; days without eaten meals don't lower the average)
- **`MealDayMacrosTooltip`** — cursor-following floating card on day-header hover showing that day's calories/protein/carbs/fat (uses eaten macros, or planned macros for planned-only days, plus planned kcal note)
- **`WeeklyMealGrid`** / **`MealTypeRow`** / **`MealSlotCard`** — multi-day grid; day columns × meal type rows. Each day header has a small action menu (**Copy day meals**, **Paste N meals from <day>**); clipboard state persists across week navigation. Each day/slot cell is **one draggable visual card**; duplicate copies stack with tilted card layers, one visible title and an `×N` tag. Dragging a stacked duplicate moves **one card** out of the stack (same cell keeps the rest); mixed distinct meals still move together. Drag to another day/slot to move; Alt/Option-drag copies as planned. Right-click or use the card's `…` menu to Duplicate, Edit, or Delete. Touch devices use long-press on the grip to drag. Slot totals and daily/weekly nutrition update from the full card.
- **Card selection & keyboard shortcuts** — click a card/cell to select it (selected card ring; second click or Enter edits). With a cell selected: `Ctrl/Cmd+C` copies the card, `Ctrl/Cmd+V` pastes into the selected cell as planned (idempotent), `Ctrl/Cmd+D` duplicates the card in place, and `Ctrl/Cmd+Delete` / `Ctrl/Cmd+Backspace` deletes the selected card (with Undo toast). `Ctrl/Cmd+Z` undoes the last undoable action. Completion toasts are bottom-right (Sonner) and include an **Undo** action for copy/paste/duplicate/create/delete operations. Pressing `T` navigates to today in Day and Multi-Day views.
- **Drag / Alt-drag** — dragging a card moves it; holding **Alt/Option** while dragging copies the card into the target cell as planned (with Undo toast).
- **`MealCardArt`** — full-bleed card artwork: uses the entry's `visualUrl` when available, otherwise requests one lazily via `POST /api/meals/[id]/visual`; while loading or when no food photo exists it renders a generic food illustration fallback.
- **`DailyMealGrid`** / **`MealItem`** — wide horizontal day timeline (xl+): four meal lanes across a shared 6 AM–10 PM time ruler (2-hour gridlines); each logged meal sits on its lane at its actual timestamp, and empty lanes show an inline dashed add stop at their natural meal time. Below xl it falls back to a stacked compact card list. Cards carry toggle/edit/delete actions
- **`NutritionSummary`** — daily radar/macro bars/insights driven by `entry.macros` and profile targets
- **`WeeklyMacroChart`** — protein/carbs/fat per day from `MealEntry.macros`
- **`DailyStatsCard`** / **`DateNavigation`** — kept helpers

## State / Data

- **`hooks/useMealPlanData.ts`** — fetches the visible week with `fetchMeals`, groups entries by day/slot, computes daily/weekly stats against targets, and exposes `refresh`, `updateEntry`, `deleteEntry`, `deleteEntries`, `duplicateSlot` (optimistic copies via `POST /api/meals/[id]/duplicate`), `moveSlot` (optimistic whole-card move via `PATCH /api/meals/[id]`), `applyPlannedDrafts` (create previewed drafts, refresh once), and `navigateDate`. Persists `viewMode`, `currentDate`, `rangeStart`, and `rangeEnd` to `localStorage` (`thrive:meal-plans-view-state`) so leaving the page (e.g. Meal Plans → Dashboard → back) restores the same Day/Multi-Day view and date range. Planning actions use `planningDayKeys` (selected range in Multi-Day, current day only in Day view).
- **`hooks/useMealPlanningFlow.ts`** — copy/paste clipboard state (`copyDay` snapshots a day's meals; `pasteDay` builds planned drafts for the target day and refreshes once). Clipboard persists across week navigation.
- **`mealPlanMutations.ts`** — pure helpers for locating, sorting, and planning whole-card duplicate/move updates in the grouped `WeeklyMeals` state.
- **`src/lib/mealVisual.ts`** — universal dish-image lookup: normalizes a meal title into progressively simpler search phrases, searches Wikipedia page images (with a non-food relevance filter), and caches both hits and misses in memory + Redis. `POST /api/meals/[id]/visual` persists the resolved URL to `MealEntry.visualUrl` so later loads don't need another lookup.
- **`types.ts`** — `MealEntryView`, `WeeklyMeals` (`dayIndex -> slot -> MealEntryView[]`), `MealDropTarget`, stats shapes.
- **`index.ts`** — barrel exports.

## Notes

- Multi-day drag/drop moves the card (or **one duplicate** out of a duplicate stack): drop on any day/slot appends to the target and removes from the source. Dropping onto the source slot is a no-op. No drag eat strip is rendered.
- Card images are automatic: existing `visualUrl` wins; otherwise the card calls the visual endpoint once, gets a matched food photo, and persists it. If lookup fails, the fallback illustration stays. No per-dish code is needed for new meals.
- Duplicate creates a full copy of every entry in the card in the same slot via `POST /api/meals/[id]/duplicate`; copies stack visually with an `×N` tag and one displayed title, and each duplicate can be dragged out individually.
- For a card with multiple entries, Edit and Delete open submenus listing each meal; Delete also offers "Delete whole card".
- Multi-day defaults to the full week on desktop and a **3-day window on phone viewports** (< 768px) that includes the current day and stays inside the current week (e.g. Fri–Sun when today is Saturday). Manual date-range selections are preserved, and old persisted default ranges are migrated to this window on phone.
- Mutations are optimistic and rolled back with an error banner if the API call fails. The grid is disabled while a refresh/mutation is in flight.
- `MealComposerModal` (from `src/components/meals`) handles creating/editing entries from the meal planner.
