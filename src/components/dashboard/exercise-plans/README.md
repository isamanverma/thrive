# Exercise Plans Components

Components for the Exercise Plans page backed by `ExercisePlan` and
`ExercisePlanItem` (`/api/exercise-plans`).

## Components

- **`ExercisePlansHeader`** — quiet page header: title and a single primary
  **New plan** action.
- **`TodayWorkoutPanel`** — the page's focal panel. Shows the focused plan's
  identity, a Monday–Sunday week strip, and the selected day's session with
  inline completion toggles (defaulting to today). Rest days show a quiet rest
  state; footer carries plan progress and a **Full plan** link.
- **`ExercisePlansList`** — single clean list of all plans with focus icon,
  name, meta (`focus · difficulty · duration · frequency`), progress, a quiet
  open action, and an actions menu (set active, edit, mark complete/reopen,
  delete).
- **`ExercisePlansEmptyState`** — one calm onboarding card with **Choose a
  routine** and **Add starter plans**.
- **`ExercisePlanDetailSheet`** — right-side sheet with plan meta, compact
  progress, weekly schedule grouped by day (Mon–Sun), per-exercise completion
  toggles, and actions (set active, edit, mark complete/reopen, delete).
- **`ExercisePlanFormModal`** — create/edit dialog with a starter template
  gallery and custom builder (dynamic exercise rows: day, name, category, sets,
  reps, duration, calories).
- **`index.ts`** — barrel exports for the components, hook, and types.

## State / Data

- **`hooks/useExercisePlansData.ts`** — loads plans with
  `fetchExercisePlans`, derives `filteredPlans`, `activeFilter`, `counts`
  (`active`, `strength`, `cardio`, `flexibility`, `completed`), and `summary`
  (`total`, `activeCount`, `completedCount`, `totalWeeklyMinutes`). Exposes
  `refresh`, `createPlan`, `createFromTemplate`, `seedStarterPlans`,
  `updatePlan`, `deletePlan`, `toggleItem`, `setActivePlan`, `markCompleted`,
  plus `busyPlanId`, `busyItemId`, and error state.
- **`types.ts`** — `ExercisePlanFilter`, `EXERCISE_PLAN_TABS`,
  `ExercisePlanView`, `ExercisePlanSummary`, and re-exports of the domain
  types from `src/lib/exercisePlans.ts`.

## Supporting Modules

- **`src/lib/exercisePlans.ts`** — shared domain module: focus/difficulty/
  category constants, validation (`parseExercisePlanDraft`,
  `parseExercisePlanPatch`, `parseExercisePlanItemPatch`), view mappers
  (`toExercisePlanView`, `toExercisePlanItemView`), and progress helpers
  (`computePlanProgress`).
- **`src/lib/exercisePlanTemplates.ts`** — `STARTER_PLAN_TEMPLATES` (six
  starter routines: Full Body Strength, Morning Cardio Blast, Yoga Flow,
  HIIT Circuit, Core Strength, Evening Stretch) used by the seed action and
  the template gallery.
- **`src/lib/exercisePlansClient.ts`** — client data layer with memory/session
  cache, inflight deduplication, and invalidation:
  `fetchExercisePlans`, `createExercisePlan`, `updateExercisePlan`,
  `deleteExercisePlan`, `updateExercisePlanItem`, `seedStarterExercisePlans`.

## API Routes

- `GET /api/exercise-plans` — list the user's plans (active first, then
  oldest), cached per user with Redis version invalidation.
- `POST /api/exercise-plans` — create a plan; activates it when requested or
  when the user has no plans.
- `GET /api/exercise-plans/[id]` — fetch a single owned plan.
- `PATCH /api/exercise-plans/[id]` — update fields, switch active plan,
  toggle completion, or replace items.
- `DELETE /api/exercise-plans/[id]` — delete an owned plan and promote the
  oldest remaining plan to active if needed.
- `PATCH /api/exercise-plans/[id]/items/[itemId]` — toggle/update an item and
  recompute the parent plan's completion and progress.
- `POST /api/exercise-plans/seed` — create any missing starter plans for the
  user and activate the first created one if no plan is active.

## Schema Models

- **`ExercisePlan`** — `id`, `userId`, `name`, `focus`, `difficulty`,
  `durationMinutes`, `frequencyPerWeek`, `description`, `isActive`,
  `completed`, `completedAt`, timestamps.
- **`ExercisePlanItem`** — `id`, `planId`, `dayOfWeek` (0 = Monday … 6 =
  Sunday), `order`, `name`, `category`, `muscleGroup`, `sets`, `reps`,
  `durationMinutes`, `calories`, `notes`, `completed`, `completedAt`,
  timestamps.

## Notes

- Filter helpers remain available on the hook (`active`, `completed`,
  `strength`, `cardio`, `flexibility`), though the page now presents a single
  focused flow instead of filter tabs.
- Delete confirmation is handled by the page (`window.confirm`) before calling
  `deletePlan`.
- Mutations are per-plan/per-item API calls; every mutation invalidates the
  user's cache version and the client cache.
