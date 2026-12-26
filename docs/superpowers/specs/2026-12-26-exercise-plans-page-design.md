# Exercise Plans Page — Full-Stack Completion

**Date:** 2026-12-26
**Status:** Completed (dashboard active-plan panel wired in Phase 5)
**Reference:** `src/app/dashboard/meal-plans/page.tsx` + `docs/refactor/phase-1-backend.md`

## Problem

`/dashboard/exercise-plans` renders hardcoded arrays (`plans`), has non-functional
tab counts for completed plans, and all actions (`Continue Plan`,
`Create New Exercise Plan`) are dead. Prisma has no exercise models.

## Approach

Mirror the Meal Plans architecture:

1. **Prisma models** (additive only): `ExercisePlan` and `ExercisePlanItem`.
2. **Shared domain module** `src/lib/exercisePlans.ts`: types, validation,
   view mappers, progress helpers.
3. **Starter templates** `src/lib/exercisePlanTemplates.ts`: the six routines
   previously hardcoded on the page, now real DB-seedable plans.
4. **API routes** under `src/app/api/exercise-plans/**` with Clerk auth,
   per-user scoping, Redis cache version invalidation, and validation.
5. **Client data layer** `src/lib/exercisePlansClient.ts` (memory/session cache
   + inflight dedupe, same pattern as `mealsClient.ts`).
6. **UI** `src/components/dashboard/exercise-plans/**` and page rewrite:
   header + animated tabs, plan cards, plan detail sheet with per-exercise
   completion, create/edit form modal (templates + custom builder), empty
   states, loading skeleton, error/retry, delete confirmation, active plan
   switching.

## Data Model

### `ExercisePlan`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | String uuid | PK |
| `userId` | String | FK -> User, cascade |
| `name` | String | trimmed, 1..120 |
| `focus` | String | `Strength`, `Cardio`, `Flexibility`, `High Intensity` |
| `difficulty` | String | `Beginner`, `Intermediate`, `Advanced`, `All Levels` |
| `durationMinutes` | Int | 1..300 |
| `frequencyPerWeek` | Int | 1..7 |
| `description` | String? | <= 500 chars |
| `isActive` | Boolean | at most one active plan per user |
| `completed` | Boolean | true when every item is completed (Mark Complete also syncs items) |
| `completedAt` | DateTime? | set when completed |
| timestamps | createdAt / updatedAt | |

Indexes: `@@index([userId])`, `@@index([userId, focus])`.
Tables are mapped to `exercise_plans` / `exercise_plan_items` because the live
database already contains a legacy `ExercisePlanItem` table with a different
shape. Mapping keeps the rollout strictly additive.

### `ExercisePlanItem`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | String uuid | PK |
| `planId` | String | FK -> ExercisePlan, cascade |
| `dayOfWeek` | Int | 0 = Monday ... 6 = Sunday |
| `order` | Int | default 0 |
| `name` | String | exercise name |
| `category` | String | `strength`, `cardio`, `flexibility`, `hiit`, `mobility` |
| `muscleGroup` | String? | |
| `sets` / `reps` | Int? | strength fields |
| `durationMinutes` | Int? | duration/cardio/yoga fields |
| `calories` | Int? | estimated burn |
| `notes` | String? | |
| `completed` | Boolean | default false |
| `completedAt` | DateTime? | |
| timestamps | createdAt / updatedAt | |

Indexes: `@@index([planId])`, `@@index([planId, dayOfWeek, order])`.

## API Contract

All routes: Clerk `auth()`, resolve `prisma.user.findUnique({ where: { clerkId } })`,
401 if unauthenticated, 404 if user missing, errors `{ error: string }`.
All mutations call `invalidateUserCache(user.id)`.

### `GET /api/exercise-plans`
Returns `{ plans: ExercisePlanView[] }`, cached with
`exercise-plans:${user.id}:v${version}`, TTL 30 days.
Order: `isActive desc`, then `createdAt asc`; each plan includes items ordered
by `dayOfWeek asc`, `order asc`.

### `POST /api/exercise-plans`
Body: `ExercisePlanDraft` (validated by `parseExercisePlanDraft`).
If `isActive` true, or the user has zero plans, activate the new plan and
deactivate all others.
Returns `201` + `ExercisePlanView`.

### `GET /api/exercise-plans/[id]`
Returns `ExercisePlanView` or 404.

### `PATCH /api/exercise-plans/[id]`
Body: `ExercisePlanPatch` (validated by `parseExercisePlanPatch`; at least one
field required).
- `isActive: true` deactivates other plans.
- `completed` true/false sets/clears `completedAt`.
- `items` provided replaces all existing items (nested deleteMany + create) and
  resets completion fields unless `completed` was passed.
Returns updated `ExercisePlanView` or 404.

### `DELETE /api/exercise-plans/[id]`
Deletes owned plan (404 when missing). If the deleted plan was active, promote
the oldest remaining plan to active. Returns `{ success: true }`.

### `PATCH /api/exercise-plans/[id]/items/[itemId]`
Body: `ExercisePlanItemPatch` (validated by `parseExercisePlanItemPatch`; at
least one field required).
Validates ownership through the plan. Updates the item (`completed` toggles
`completedAt`). Then recomputes the parent plan: `completed = all items
completed` (requires at least one item), `completedAt` set when completed else
null. Returns the updated `ExercisePlanView`.

### `POST /api/exercise-plans/seed`
Creates any of `STARTER_PLAN_TEMPLATES` whose `name` is not already used by the
user. If the user has no active plan, the first created starter plan is active.
Returns `{ plans: ExercisePlanView[], created: number }`.

## Shared Types (`src/lib/exercisePlans.ts`)

- `EXERCISE_CATEGORIES`, `EXERCISE_FOCUS_TYPES`, `EXERCISE_DIFFICULTIES`
- `ExercisePlanItemView`, `ExercisePlanView`, `ExercisePlanItemDraft`,
  `ExercisePlanDraft`, `ExercisePlanPatch`, `ExercisePlanPatchData`,
  `ExercisePlanItemPatch`, `ExercisePlanItemPatchData`
- `ValidationError`
- `parseExercisePlanDraft`, `parseExercisePlanPatch`, `parseExercisePlanItemPatch`
- `toExercisePlanItemView`, `toExercisePlanView`, `computePlanProgress`
- `DAY_NAMES` (Mon..Sun), `dayName(dayOfWeek)`

`ExercisePlanView.progress` is 0..100 integer computed from completed items.

## Starter Templates (`src/lib/exercisePlanTemplates.ts`)

`STARTER_PLAN_TEMPLATES: ExercisePlanTemplate[]` — Full Body Strength (active),
Morning Cardio Blast, Yoga Flow, HIIT Circuit, Core Strength, Evening Stretch.
Each has `items` with `dayOfWeek`, `order`, `name`, `category`, `muscleGroup`,
`sets`, `reps`, `durationMinutes`, `calories`, `notes`.

## Client Data Layer (`src/lib/exercisePlansClient.ts`)

Session + memory cache (5 min TTL, single key `"plans"`), inflight dedupe,
`invalidateExercisePlansClientCache()`.

- `fetchExercisePlans(options?: { force?: boolean }): Promise<GetExercisePlansResponse | null>`
- `createExercisePlan(draft): Promise<ExercisePlanView>`
- `createExercisePlanFromTemplate(template): Promise<ExercisePlanView>`
- `updateExercisePlan(id, patch): Promise<ExercisePlanView>`
- `deleteExercisePlan(id): Promise<void>`
- `updateExercisePlanItem(planId, itemId, patch): Promise<ExercisePlanView>`
- `toggleExercisePlanItem(planId, itemId, completed): Promise<ExercisePlanView>`
- `seedStarterExercisePlans(): Promise<{ plans: ExercisePlanView[]; created: number }>`

## Hook (`src/components/dashboard/exercise-plans/hooks/useExercisePlansData.ts`)

`ExercisePlanFilter = "active" | "strength" | "cardio" | "flexibility" | "completed"`

Filter semantics:
- `active`: not completed
- `completed`: completed
- `strength` / `cardio` / `flexibility`: not completed and `focus.toLowerCase()`
  includes the filter string.

Return shape:
```ts
{
  plans: ExercisePlanView[];
  filteredPlans: ExercisePlanView[];
  activeFilter: ExercisePlanFilter;
  setActiveFilter: (filter: ExercisePlanFilter) => void;
  counts: Record<ExercisePlanFilter, number>;
  summary: {
    total: number;
    activeCount: number; // isActive plans
    completedCount: number;
    totalWeeklyMinutes: number; // sum of non-completed durationMinutes * frequencyPerWeek
  };
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createPlan: (draft: ExercisePlanDraft) => Promise<ExercisePlanView | null>;
  createFromTemplate: (template: ExercisePlanTemplate) => Promise<ExercisePlanView | null>;
  seedStarterPlans: () => Promise<number>;
  updatePlan: (id: string, patch: ExercisePlanPatch) => Promise<ExercisePlanView | null>;
  deletePlan: (id: string) => Promise<boolean>;
  toggleItem: (planId: string, itemId: string, completed: boolean) => Promise<boolean>;
  setActivePlan: (id: string) => Promise<boolean>;
  markCompleted: (id: string, completed: boolean) => Promise<boolean>;
  busyPlanId: string | null;
  busyItemId: string | null;
  clearError: () => void;
}
```

## UI Components (`src/components/dashboard/exercise-plans/`)

- `types.ts` — re-exports domain types + `ExercisePlanFilter`, tab config.
- `ExercisePlansHeader.tsx` — title/brand header, summary line, 5 animated tabs
  (`Active Plans`, `Strength`, `Cardio`, `Flexibility`, `Completed`) with counts.
- `ExercisePlanCard.tsx` — plan card: focus icon/accent, active ping badge,
  duration/frequency, difficulty pill, progress number ticker + bar, primary
  button (`Continue Plan` / `Completed`), secondary actions (set active, edit,
  delete) exposed via `DropdownMenu` or icon buttons.
- `ExercisePlanDetailSheet.tsx` — right-side `Sheet` with plan header, weekly
  schedule grouped by day (Mon..Sun), each item checkable (toggle completion
  with busy state), meta (sets/reps/duration/calories), actions: set active,
  edit, mark complete, delete. Reflects updated plan from parent state.
- `ExercisePlanFormModal.tsx` — `Dialog` supporting create + edit:
  - Create mode: template gallery (use one / use all starters) + custom builder
    form with dynamic exercise rows (day, name, category, sets, reps, duration,
    calories).
  - Edit mode: prefilled form for plan fields + items.
  - Client-side validation messages; disables while saving; closes on success.
- `ExercisePlansEmptyState.tsx` — filter-aware empty state, with
  `Add starter plans` + `Create custom plan` when no plans exist, and
  `Back to Active Plans` otherwise.
- `index.ts` — barrel exports.
- `hooks/useExercisePlansData.ts` — above hook.
- `README.md` — component/data documentation.

## Page (`src/app/dashboard/exercise-plans/page.tsx`)

Client page composed with the header, scrollable card grid, bottom CTA
(`Create New Exercise Plan`), detail sheet, form modal, inline loading skeleton,
error banner with retry, empty state, delete confirm via `window.confirm`.
Keep the existing visual language: `BlurFade`, `NumberTicker`, `motion` layout
underline, muted/30 cards, orange primary tokens.

`loading.tsx` updated to skeleton matching the final page.

## Testing

`tests/exercisePlans.test.ts`:
- validation: draft/patch/item patch acceptance + rejection cases
- view mapping + progress/completion computation
- API route tests with mocked Prisma/Clerk/Redis: auth 401, user 404, GET
  cache hit/miss, POST create + activation, PATCH replace items / isActive /
  completed, DELETE 404/success/promote active, item PATCH toggles completion
  and recomputes parent plan, seed skips existing names.
- Update `tests/mocks/prisma.ts` with `exercisePlan` / `exercisePlanItem` mocks.

## Database Rollout (safe/additive)

Do **not** run `prisma db push` blindly — the live DB has drift columns not in
the schema. Run `npx prisma generate` for types and apply additive SQL from
`prisma/sql/2026-12-26-exercise-plans.sql` with `npx prisma db execute`.

## Agent Assignments (parallel, disjoint files)

1. **Backend API**: `src/app/api/exercise-plans/**`, `tests/exercisePlans.test.ts`.
2. **Client data layer**: `src/lib/exercisePlansClient.ts`,
   `src/components/dashboard/exercise-plans/hooks/useExercisePlansData.ts`,
   `src/components/dashboard/exercise-plans/types.ts`.
3. **UI components**: everything in `src/components/dashboard/exercise-plans/`
   except `hooks/**` and `types.ts` (card, header, detail sheet, form modal,
   empty state, `index.ts`, README).
4. **Page + loading**: `src/app/dashboard/exercise-plans/page.tsx`,
   `loading.tsx`, `tests/mocks/prisma.ts`.
5. **QA/integration** (after 1–4): run `npx tsc --noEmit`, `npm run lint`,
   `npm test`, `npm run build`; fix cross-module integration issues only.
