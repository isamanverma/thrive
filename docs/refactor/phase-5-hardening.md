# Phase 5 — Hardening & Dashboard Exercise Integration

**Status:** Completed (verified: `npx tsc --noEmit`, `npm run lint` 0 errors/5 pre-existing warnings, `npm test` 12 suites / 249 tests, `npm run build`).

**Goal:** Close the correctness/security follow-ups from the Phase 4 reconciliation audit and replace the dashboard's placeholder exercise panel with real active-plan data.

## Scope

### Dashboard exercise integration
- `/api/dashboard/overview` returns `exercise` for the selected date: active plan id/name, plan progress, and the plan items scheduled for that day (Monday-based `dayOfWeek`).
- `/dashboard` renders the real items via `ExerciseCard`, toggles completion through `PATCH /api/exercise-plans/[id]/items/[itemId]`, and links to `/dashboard/exercise-plans` for setup/rest days.
- Removed hardcoded `dummyExercises`, no-op repeat/video buttons, and the `WeeklyProgressChart` exercise TODO.

### Backend hardening
- `/api/users` binds identity to Clerk `auth().userId`, rejects mismatched `clerkId` (403), validates profile fields via shared `parseProfileUpdate`, prefers the canonical Clerk primary email, and returns sanitized user fields.
- Centralized `ensureUserForClerk` (`src/lib/userAccount.ts`): race-safe `upsert` provisioning and placeholder-email repair. `/api/user` and `/api/user/preferences` use it; preference GET uses upsert.
- Profile/preference/user writes invalidate the per-user cache version. Cached dashboards/meals/exercise plans use a 1-hour TTL bound.
- Dashboard overview honors `UserPreference.weekStartDay`, uses bounded week + 60-day streak queries, and caches for 1 hour.
- Exercise-plan create/update/delete/seed and item PATCH run in Prisma transactions with owner-scoped updates (`where: { id, userId }`); item PATCH reduces round trips, updates items with `plan: { userId }` scoping, and uses a serializable transaction with retry to avoid stale parent completion flags under concurrent toggles.
- Metadata-only exercise edits match items by day/content (ignoring global vs per-day `order` reindexing), so editing plan metadata preserves item completion.
- Meal PATCH only re-validates `sourceEntryId` when it changes, so a duplicated/copied meal stays editable after its source entry is deleted.
- Dashboard hook keeps a full busy-id set, forces fresh overview fetches after mutations, ignores stale responses by sequence id, and preserves mutation error messages. Onboarding's existing-user redirect now checks `{ exists }` instead of a stale top-level `id`.
- Metadata-only exercise plan edits (same items, no `completed` flag) preserve existing item completion state.
- Meal PATCH and visual persistence use owner-scoped updates; `sourceEntryId` must reference an existing meal owned by the user (and cannot self-reference).
- Meal validation bounds: ingredient name/unit/note/amount/calories, macro caps, assumption counts/lengths, transcript turns/content, chat note length, `visualUrl` http(s) URL validation, `sourceEntryId` length.
- `parseRateLimit` sweeps idle user keys and caps tracked users.
- Export includes exercise plans and their items.
- `mealVisual` rejects lookalike hostnames (`evilwikimedia.org`) and enforces an overall lookup deadline.

## Key files
- `src/app/api/dashboard/overview/route.ts`, `src/hooks/useDashboardData.ts`, `src/components/dashboard/ExerciseCard.tsx`, `src/components/dashboard/DailyProgressPanel.tsx`, `src/app/dashboard/page.tsx`
- `src/lib/userAccount.ts`, `src/lib/profileValidation.ts`, `src/app/api/users/route.ts`, `src/app/api/user/route.ts`, `src/app/api/user/preferences/route.ts`, `src/lib/prisma.ts`
- `src/app/api/exercise-plans/**`, `src/app/api/meals/**`, `src/lib/mealEntry.ts`, `src/lib/parseRateLimit.ts`, `src/app/api/user/export/route.ts`

## Follow-ups (not required for Phase 5 closeout)
- Add an additive unique index for `(userId, name)` on `exercise_plans` to fully close concurrent seed races (needs live-data duplicate check + explicit DB approval).
- Reconcile exercise items by id (instead of replace-on-change) so editing one item keeps completion on other items.
- Wire `WeeklyProgressChart` to real weekly exercise completion data if a dashboard chart is reintroduced.
- Consider Redis-backed rate limiting and durable cache-version bumping if strict multi-instance guarantees are needed.
