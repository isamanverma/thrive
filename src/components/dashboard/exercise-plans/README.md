# Exercise Components

Components for `/dashboard/exercise-plans`, styled to match the Meal Plans
workspace (compact header toolbar, stats strip, Day/Week toggle, dense Day
timeline + summary sidebar, full-width weekly board).

## Layout

- **`ExercisePlansHeader`** — compact toolbar mirroring `MealPlanHeader`:
  sr-only `h1`, center date/week navigation (`DateRangePicker`, prev/next,
  Today), left plan switcher + Day/Week switch, right New plan / Edit plan /
  notifications. Plan actions (complete/reopen, delete) live in the plan menu.
- **`ExerciseStatsStrip`** — 4-column weekly summary strip (exercises done,
  sessions done, planned minutes, rest days) shown above the Week board.
- **`ExerciseDayView`** — Day mode timeline row labelled "Workout" with a
  responsive card grid for the selected date's session (`ExerciseItemCard`);
  supports Ctrl/⌘+←/→ and touch swipe day navigation.
- **`ExerciseWeekBoard`** — Week mode 7-day board (horizontal scroll on narrow
  screens) with per-date completion toggles; clicking a day header opens that
  day in Day mode. Selected cards support Ctrl/⌘ shortcuts: D duplicate, C
  copy, X cut, V paste, Delete/Backspace remove, Z undo.
- **`AddExerciseDialog`** — add one library or custom exercise directly to a
  plan (creates "My exercises" when no plan exists).
- **`ExercisePlanSummary`** — right-hand 400px summary card in Day mode
  (weekly progress ring, stats, clickable per-day progress bars); compact
  version appears above the timeline on smaller screens.
- **`ExerciseItemCard`** — shared exercise card (full or compact board variant).
- **`ExerciseDetailSheet`** — detail sheet with lazy GIF, muscles, steps, and
  per-exercise editable sets/reps.
- **`ExercisePlanFormModal` + `ExercisePlanBuilder`** — single plan editor
  (library picker or custom rows), used for New/Edit plan.
- **`ExercisePlansEmptyState` + `ExerciseTemplateGallery`** — starter plans
  (with exercise preview) or add a single exercise / build custom when no plan
  exists.

## Data / helpers

- `exerciseWeekStats.ts` — pure weekly stats/day summaries for board & summary.
- `hooks/useExercisePlansData.ts` — plan CRUD + per-date completions + item
  add/delete/edit.
- `hooks/useExercisePlanBoardActions.ts` — week clipboard/duplicate/delete/undo.
- `hooks/useExerciseLibrary.ts` — debounced library search for the picker.
- `src/lib/exerciseCatalog*.ts` — catalog search/detail + plan enrichment.

## API & assets

- `GET /api/exercises`, `GET /api/exercises/[id]`; `/api/exercise-plans/**`.
- Thumbnails: `public/exercises/images/`; catalog: `src/data/exercises.json`;
  GIFs lazy from jsDelivr. Attribution: `© Gym visual — https://gymvisual.com/`.
