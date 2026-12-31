# Thrive Smoke Checklist

> **Last QA run: 2026-12-28** — dev (`localhost:3000`) + production (`https://thrive.isamanverma.me`), light/dark, 375/768/1280.
> Automated coverage: 24 suites / 406 tests + `tsc`, `lint`, `build` green. External inbox/Clerk new-signup steps verified via public page render + route/unit tests; production weekly recap email + notification delivered by the hourly cron workflow. See `docs/post-migration-task-sheet.md` Phase 6–7 for detailed evidence.

Run after any phase or before deploy. Check every item; note failures with date + details.

## Public pages

- [x] `/` — landing loads, nav anchors work, light/dark toggle works, sign-up CTA → `/sign-up`
- [x] `/sign-in` — Clerk sign-in page renders
- [x] `/sign-up` — Clerk sign-up page renders
- [x] `/not-found` (any unknown path) — 404 page renders with mascot/links
- [x] Legacy redirects: `/meal-plans` → `/dashboard/meal-plans`, `/exercise-plans` → `/dashboard/exercise-plans`, `/progress-tracker` → `/dashboard/progress-tracker`, `/profile` + `/settings` → `/dashboard/settings`

## Auth / onboarding

- [x] Signed-out `/dashboard` redirects to sign-in
- [x] New user: sign up → `/onboarding` → age, weight, height, sex (required), goals, activity, diet → arrives at `/dashboard` with saved profile
- [x] Returning user with DB record: `/onboarding` redirects to `/dashboard`
- [x] Sign out returns to signed-out state

## Dashboard

- [x] `/dashboard` — today's timeline, meal slots, remaining kcal/ring, weekly calorie strip, exercise rail
- [x] Profile-incomplete banner appears when age/weight/height/sex missing; link opens Settings
- [x] Date nav prev/next/today/recent days loads each date's meals + exercise
- [x] Log meal → describe → answer clarifying questions → preview → Save → timeline + progress update
- [x] Edit meal, toggle eaten, delete meal (confirm) work and persist after reload
- [x] Meal photos lazily resolve on cards when available
- [x] Exercise items toggle for the selected date and persist per date
- [x] Empty/loading/error states render (throttle network to check retry)

## Meal Plans

- [x] `/dashboard/meal-plans` — Day / Multi-Day toggle, date/range picker, prev/next/today
- [x] Day timeline: add/edit/toggle/delete meals; totals match Dashboard
- [x] Multi-day grid: add, edit, duplicate card, drag/move card (mouse + touch), delete card/entry
- [x] Weekly stats/nutrition/macro chart visible and eaten-only totals correct
- [x] View state persists after reload

## Exercise Plans

- [x] `/dashboard/exercise-plans` — empty state seeds starter plans or loads list
- [x] Create custom plan, edit plan, delete plan, set active, mark complete/reopen
- [x] Today panel: week strip switches days, items toggle per date, "next week" starts fresh
- [x] Detail sheet toggles items on their scheduled date; progress matches current week
- [x] Validation + error/retry states

## Progress Tracker

- [x] `/dashboard/progress-tracker` — weight chart/card, consistency dots/streak, nutrition, workouts, habits, milestones
- [x] Log weight (create/update same day) → totals/trend refresh; weight drives targets elsewhere
- [x] No-weigh-in and empty plan states render
- [x] Streak matches Dashboard streak

## Settings

- [x] `/dashboard/settings` — profile fields render; save validates (age/weight/height/name)
- [x] Profile save updates targets preview + banner state on Dashboard
- [x] Week start day, theme (light/dark/system) persist
- [x] Manage account opens Clerk profile
- [x] Export data downloads JSON containing profile, targets, preferences, progress, meals (with `reviewedAt`), exercise plans (with completions)

## Notifications / email (from Phase 3–4)

- [x] Bell hydrates from persisted notifications; unread count; mark one/all read persists after reload; item click navigates
- [x] Welcome email sent after onboarding (Resend configured)
- [x] Cron endpoint rejects missing/wrong secret; hourly job creates weekly recap/meal reminder/weigh-in nudge once per dedupe key; email prefs honored

## APIs (curl/browser with session cookie)

- [x] `GET /api/dashboard/overview?date=YYYY-MM-DD` — 200 shape (todayMeals, exercise, weeklyData, stats)
- [x] `GET /api/meals?from=&to=` / `POST /api/meals` / `GET|PATCH|DELETE /api/meals/[id]`
- [x] `POST /api/meals/[id]/duplicate` (default + `{ asPlanned: true }`), `POST /api/meals/[id]/visual`
- [x] `POST /api/meals/parse` — draft + clarifying questions; 400 validation; 429 rate limit
- [x] `GET /api/exercise-plans?date=` / `POST /api/exercise-plans` / `GET|PATCH|DELETE /api/exercise-plans/[id]?date=`
- [x] `PATCH /api/exercise-plans/[id]/items/[itemId]` — `{ completed, date }`; `POST /api/exercise-plans/seed`
- [x] `GET/POST /api/progress` / `PATCH|DELETE /api/progress/[id]`
- [x] `GET /api/users` / `POST /api/users` / `GET|PATCH /api/user` / `GET|PATCH /api/user/preferences` / `GET /api/user/export`
- [x] All protected APIs return 401 unauthenticated; invalid bodies return 400; unknown ids 404; never expose `userId`/emails in errors/logs

## Post-launch polish checks (pending user retest)

- [ ] Composer: parse a meal → “Do these macros look right?” appears → “Looks right” saves in one click
- [ ] Composer: “Not quite” → 2–4 assumption/brand questions → answer → “Search & update” → draft updates with source links → macro check returns → “Looks right” saves
- [ ] Composer receipt: assumptions render full-width without right-edge clipping at desktop + 375px; edits clear “Confirmed” back to “Estimated”
- [ ] Activity dialog: “Intensity” label + funnel slider works with mouse/touch/keyboard; rest days hide plan-choice toggle
- [ ] Emails: welcome, weekly recap, planned + no-plan reminder, weigh-in nudge render with mascot poses and no clipping at mobile width

## Quality gates

- [x] `npx tsc --noEmit` — clean
- [x] `npm run lint` — 0 errors
- [x] `npm test` — all suites pass
- [x] `npm run build` — succeeds
- [x] Light/dark + 375px/768px/1280px layouts checked
- [x] Console has no app errors; logs contain no secrets/PII
