# Exercise Components

Components for `/dashboard/exercise-plans`.

## User journey

One screen, no duplicated plan data:

1. **Header (`ExercisePlansHeader`)** — the plan name is the page title and plan
   switcher; plan meta appears once below it. Actions: Edit plan, plan overflow
   (complete/reopen, delete), New plan. No separate plan list/tabs.
2. **Week navigation (`ExerciseWeekNav`)** — one week list (Mon–Sun) with date
   and a compact status marker (partial dot / done check). Selecting a day
   controls the session; it does not repeat exercise lists.
3. **Day session (`ExerciseDaySession`)** — the selected day's exercises in one
   flat list: thumbnail, name, notes, target/equipment/volume columns on wide
   screens, and a per-date check-off. Clicking an exercise opens
   `ExerciseDetailSheet` (lazy GIF, muscles, numbered instructions).
4. **Plan editing (`ExercisePlanFormModal` + `ExercisePlanBuilder`)** — one
   editor for creating/updating a plan. Pick from the searchable library
   (`ExercisePickerView`) or add a custom entry; added rows land on the
   selected day and save once. No standalone library tab or add-to-plan dialog.
5. **Empty state (`ExercisePlansEmptyState`)** — template gallery
   (`ExerciseTemplateGallery`) or build custom directly.

## State / data

- `hooks/useExercisePlansData.ts` — plans fetch/mutations; item views include
  the enriched `exercise` summary.
- `hooks/useExerciseLibrary.ts` — debounced search/filters/pagination.
- `src/lib/exerciseCatalog.ts` / `exercisePlanCatalog.ts` — server catalog and
  plan-view enrichment (`exerciseId` validation).
- `src/lib/exerciseCatalogClient.ts` — client fetches for `/api/exercises`.
- `src/lib/exercisePlanTemplates.ts` — six dataset-backed starter routines.

## API

- `GET /api/exercises`, `GET /api/exercises/[id]` — public catalog search/detail.
- `GET/POST /api/exercise-plans`, `GET/PATCH/DELETE /api/exercise-plans/[id]`,
  `PATCH /api/exercise-plans/[id]/items/[itemId]`, `POST /api/exercise-plans/seed`
  — owner-scoped plan CRUD, per-date completions, seeding.

## Assets

- Thumbnails: `public/exercises/images/` (1,324 files, immutable cache).
- Data: `src/data/exercises.json` (English-trimmed catalog).
- GIFs: lazy from jsDelivr CDN. Attribution: `© Gym visual — https://gymvisual.com/`
  (see `docs/exercise-dataset-attribution.md`).
