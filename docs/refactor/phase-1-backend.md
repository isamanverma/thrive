# Phase 1 — Additive Backend (`MealEntry` + `/api/meals`)

**Goal:** Add the new meal-entry data model, API, target calculator, and client helpers **without removing or changing any existing Spoonacular app code.**

**Status:** ✅ Completed 2026-12-24.

**Depends on:** Phase 0.

**Owns (new/edit only):**
- `prisma/schema.prisma` (additive edits only)
- `src/generated/prisma/**` (regenerated)
- `src/app/api/meals/route.ts` (new)
- `src/app/api/meals/[id]/route.ts` (new)
- `src/lib/mealsClient.ts` (new)
- `src/lib/mealEntry.ts` (new — shared types, validation, mappers)
- `src/lib/nutritionTargets.ts` (new)
- `src/lib/mealDate.ts` (new)
- `tests/meals.test.ts` (new)
- `tests/mocks/prisma.ts` (extend)

**Does not touch:** any existing route, any UI file, `src/proxy.ts`, `next.config.ts`, `.env.local.example`, `package.json`.

## Steps

### 1. Schema additions

In `prisma/schema.prisma`:
- Add `model MealEntry` exactly as in [`meal-entry-contract.md`](./meal-entry-contract.md).
- On `model User`, add `sex String?` and `mealEntries MealEntry[]`.
- Keep every existing model/relation untouched.

Run and commit generated client:
```bash
npx prisma generate
npx prisma db push
git add prisma/schema.prisma src/generated/prisma
```

> `src/generated/prisma` is tracked in git. Always commit regenerated output or builds will mismatch.
>
> **Observed on this repo (2026-12-24):** the live DB has drift columns that are not in `schema.prisma` (`MealPlanItem.completed`, `Progress.caloriesTarget`, `Progress.exercisesCompleted`, `Progress.mealsCompleted`, `Progress.totalExercises`, `Progress.totalMeals`), so `prisma db push` warns it would drop them. To keep Phase 1 strictly additive, apply only the new DDL (`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "sex" TEXT`, `CREATE TABLE IF NOT EXISTS "MealEntry" (...)` + indexes + FK) instead of running `db push` with `--accept-data-loss`. Phase 4 owns destructive schema pruning. Verified with a Prisma create/read/delete smoke test.

### 2. Date helpers — `src/lib/mealDate.ts`

UTC-safe helpers for `YYYY-MM-DD` strings:
- `isDateKey(s): boolean` — regex `/^\d{4}-\d{2}-\d{2}$/`.
- `parseDateKey(s): Date` — `new Date(s + "T00:00:00Z")`.
- `formatDateKey(d: Date): string` — use `getUTCFullYear/Month/Date`.
- `addDays(dateKey, n): string` — UTC arithmetic.
- `dayOfWeek(dateKey): number` — `parseDateKey(s).getUTCDay()` (0=Sun…6=Sat).
- `weekRange(dateKey, weekStartDay): { from, to }` — offset using UTC day-of-week, inclusive 7 (or `dayCount`) strings.
- `todayDateKey()` — client uses local date; server fallback `new Date().toISOString().slice(0,10)`.

Never use server-local `getDay()`/`setHours()` for user days.

### 3. Targets — `src/lib/nutritionTargets.ts`

Implement the formula from the contract:
```ts
export function computeTargets(user: {
  age?: number | null; weight?: number | null; height?: number | null;
  sex?: string | null; activityLevel?: string | null; goals?: string | null;
}): MacroTargets
```
- Return fallback `{ calories: 2000, protein: 150, carbs: 250, fat: 65 }` if age/weight/height missing or ≤ 0.
- Otherwise Mifflin-St Jeor → activity factor → goal adjustment → macro split; all rounded.
- Export `FALLBACK_TARGETS`.

### 4. API route `/api/meals` — `src/app/api/meals/route.ts`

Follow contract shapes exactly.
- `auth()` → map `clerkId` to DB user (`prisma.user.findUnique`); `401`/`404`.
- **GET**:
  - Read `from`/`to` from query; validate `YYYY-MM-DD`; if omitted default to last 7 days via `mealDate`.
  - Cache key `meals:${userId}:${from}:${to}:v${version}` using `redis`, `getUserCacheVersion`, `invalidateUserCache` from `@/lib/redis` (copy cache read/write pattern from `src/app/api/meal-plans/current/route.ts`; cache JSON directly).
  - Query `prisma.mealEntry.findMany({ where: { userId, date: { gte: from, lte: to } }, orderBy: [{ date: "asc" }, { timestamp: "asc" }] })`.
  - Build `entries` (map to `MealEntryView`), `targets = computeTargets(user)`, `dailyTotals` (sum macros per `date`).
- **POST**:
  - Validate body per contract; reject bad date/slot/missing title/ingredients; coerce numbers.
  - `prisma.mealEntry.create`, then `await invalidateUserCache(user.id)`.
  - Return `201` with `MealEntryView`.

### 5. API route `/api/meals/[id]` — `src/app/api/meals/[id]/route.ts`

- **GET**: `prisma.mealEntry.findFirst({ where: { id, userId } })` → `200`/`404`.
- **PATCH**: whitelist allowed fields; owner-scoped update; reject invalid slot/date/types; `invalidateUserCache`; return updated `MealEntryView`.
- **DELETE**: owner-scoped `deleteMany({ where: { id, userId } })` (check count → `404` if 0); `invalidateUserCache`; return `{ success: true }`.

### 6. Client helpers — `src/lib/mealsClient.ts`

No recipe/Spoonacular logic. Export:
- Types: `MealEntryView`, `MealDraft`, `MacroTargets`, `Ingredient`, `Assumption`, `ChatTurn`, `GetMealsResponse`.
- `fetchMeals(from: string, to: string): Promise<GetMealsResponse | null>` — GET `/api/meals?from=&to=` with in-memory cache (5 min) + sessionStorage cache + inflight dedupe (carry over the pattern from `mealPlanClient.ts`; keys `meals:{from}:{to}`), plus `invalidateMealsClientCache()`.
- `createMeal(draft: MealDraft): Promise<MealEntryView>` — POST `/api/meals`.
- `updateMeal(id: string, patch: Partial<...>): Promise<MealEntryView>` — PATCH `/api/meals/[id]`.
- `deleteMeal(id: string): Promise<void>`.
- After each mutation, `invalidateMealsClientCache()`.

### 7. Tests

- Extend `tests/mocks/prisma.ts`: add `user.findUnique`, `mealEntry` (`findMany`, `findFirst`, `create`, `update`, `deleteMany`).
- Create `tests/meals.test.ts` covering:
  - `GET` unauthorized → 401; unknown user → 404; valid range → entries/targets/dailyTotals; date validation 400.
  - `POST` creates + calls Redis invalidation (mock `@/lib/redis` or assert DB/create) and rejects invalid body.
  - `GET/PATCH/DELETE /api/meals/[id]`: owner scoping, `completed` PATCH, delete 404 when missing.
  - `computeTargets`: male/female/missing sex, fallback, goal adjustments.

## Verify

```bash
npx tsc --noEmit && npm run lint && npm test && npm run build
```

Optional manual check:
```bash
curl -s "http://localhost:3000/api/meals?from=$(date -u +%F)&to=$(date -u +%F)" -H "Cookie: ..." # or test via authenticated session
```

**Acceptance:** old app still works unchanged; `/api/meals` responds with contract shapes; all checks green.

## Watch-outs

- Do not remove or edit old models yet — Phase 4 does pruning.
- `Prisma.Json` values must be serializable; validate arrays/objects on POST/PATCH.
- Always `invalidateUserCache` after writes so later dashboard/meals caches don't go stale.
- Timezone: use `mealDate` helpers everywhere; never server-local date parsing.
