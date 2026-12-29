# Exercise Components

Components for `/dashboard/exercise-plans`, backed by `ExercisePlan`,
`ExercisePlanItem` (nullable `exerciseId` link), `ExerciseCompletion` and the
bundled 1,324-exercise catalog (`src/lib/exerciseCatalog.ts`).

## Layout

The page has three tabs (`ExerciseTabs`):

- **Today (`ExerciseTodayTab`)** — focused plan identity, Monday–Sunday week
  strip with per-day completion indicators, selected-day session cards with
  dataset thumbnails + metadata, per-date check-off toggles, week progress, and
  a shortcut to the full plan. Rest days show a calm rest state.
- **Plan (`ExercisePlanTab`)** — plan list sidebar (select, set active, edit,
  complete/reopen, delete) plus a readable weekly board grouped Mon–Sun. Day
  rows show exercise cards with thumbnail, target/sets×reps, per-date check-off
  for the scheduled date, and click-through to exercise instructions.
- **Library (`ExerciseLibraryTab`)** — searchable/filterable catalog grid
  (body part, equipment, target muscle) with pagination, attribution footer, and
  quick **+** add-to-plan. Cards open `ExerciseDetailSheet` (animated GIF loaded
  on demand from the dataset CDN, step-by-step instructions, muscles worked).

## Other components

- **`ExerciseDetailSheet`** — exercise detail sheet; fetches English
  instructions/steps from `/api/exercises/[id]`, lazy-loads the GIF with local
  thumbnail fallback, keeps `© Gym visual` attribution, optional Add to plan.
- **`ExerciseThumbnail`** — local 180×180 dataset thumbnail with icon fallback.
- **`AddExerciseDialog`** — choose plan/day + sets/reps/min/kcal/notes, then
  append the catalog exercise to the plan.
- **`ExercisePlanFormModal`** — new-plan flow: starter template gallery
  (dataset-backed) or custom builder.
- **`ExercisePlanBuilder`** — plan fields + weekly exercise rows (library
  exercises or custom entries), editable day/sets/reps/min/kcal/notes, inline
  validation, and an in-modal library picker (`ExercisePickerView`).
- **`ExercisePlansEmptyState`** — choose a routine or add starter plans.
- **`ExercisePlansHeader`** — page header with **New plan**.

## State / data

- `hooks/useExercisePlansData.ts` — plans fetch/mutations (unchanged contract,
  now with enriched item views containing `exercise` summary).
- `hooks/useExerciseLibrary.ts` — debounced search + facet filters + pagination
  for the library/picker.
- `src/lib/exerciseCatalog.ts` — server catalog helpers (`searchExerciseLibrary`,
  `getExerciseById`, facets, totals).
- `src/lib/exercisePlanCatalog.ts` — enrich plan item views with catalog
  summaries and validate `exerciseId` links.
- `src/lib/exerciseCatalogClient.ts` — client fetch helpers.
- `src/lib/exercisePlanTemplates.ts` — six dataset-backed starter routines.
- `src/lib/exercisePlansClient.ts` — plan CRUD/toggle/seed client layer.

## API routes

- `GET /api/exercises?q&bodyPart&equipment&target&limit&offset` — public catalog
  search (max 60 per page).
- `GET /api/exercises/[id]` — public exercise detail (4-digit id) + attribution.
- `GET/POST /api/exercise-plans`, `GET/PATCH/DELETE /api/exercise-plans/[id]`,
  `PATCH /api/exercise-plans/[id]/items/[itemId]`, `POST /api/exercise-plans/seed`
  — owner-scoped plan CRUD, per-date completions, and starter seeding; items
  accept optional `exerciseId` validated against the catalog.

## Assets

- Thumbnails: `public/exercises/images/<id>-<media>.jpg` (1,324 files, ~11 MB,
  immutable cache in `next.config.ts`).
- Catalog data: `src/data/exercises.json` (trimmed English-only dataset ~1.6 MB).
- GIFs: loaded lazily from the dataset's jsDelivr CDN; attribution required
  (`© Gym visual — https://gymvisual.com/`). See
  `docs/exercise-dataset-attribution.md`.
