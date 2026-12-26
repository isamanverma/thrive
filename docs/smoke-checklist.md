# Thrive Smoke Checklist

Run after any phase or before deploy. Check every item; note failures with date + details.

## Public pages

- [ ] `/` — landing loads, nav anchors work, light/dark toggle works, sign-up CTA → `/sign-up`
- [ ] `/sign-in` — Clerk sign-in page renders
- [ ] `/sign-up` — Clerk sign-up page renders
- [ ] `/not-found` (any unknown path) — 404 page renders with mascot/links
- [ ] Legacy redirects: `/meal-plans` → `/dashboard/meal-plans`, `/exercise-plans` → `/dashboard/exercise-plans`, `/progress-tracker` → `/dashboard/progress-tracker`, `/profile` + `/settings` → `/dashboard/settings`

## Auth / onboarding

- [ ] Signed-out `/dashboard` redirects to sign-in
- [ ] New user: sign up → `/onboarding` → age, weight, height, sex (required), goals, activity, diet → arrives at `/dashboard` with saved profile
- [ ] Returning user with DB record: `/onboarding` redirects to `/dashboard`
- [ ] Sign out returns to signed-out state

## Dashboard

- [ ] `/dashboard` — today's timeline, meal slots, remaining kcal/ring, weekly calorie strip, exercise rail
- [ ] Profile-incomplete banner appears when age/weight/height/sex missing; link opens Settings
- [ ] Date nav prev/next/today/recent days loads each date's meals + exercise
- [ ] Log meal → describe → answer clarifying questions → preview → Save → timeline + progress update
- [ ] Edit meal, toggle eaten, delete meal (confirm) work and persist after reload
- [ ] Meal photos lazily resolve on cards when available
- [ ] Exercise items toggle for the selected date and persist per date
- [ ] Empty/loading/error states render (throttle network to check retry)

## Meal Plans

- [ ] `/dashboard/meal-plans` — Day / Multi-Day toggle, date/range picker, prev/next/today
- [ ] Day timeline: add/edit/toggle/delete meals; totals match Dashboard
- [ ] Multi-day grid: add, edit, duplicate card, drag/move card (mouse + touch), delete card/entry
- [ ] Weekly stats/nutrition/macro chart visible and eaten-only totals correct
- [ ] View state persists after reload

## Exercise Plans

- [ ] `/dashboard/exercise-plans` — empty state seeds starter plans or loads list
- [ ] Create custom plan, edit plan, delete plan, set active, mark complete/reopen
- [ ] Today panel: week strip switches days, items toggle per date, "next week" starts fresh
- [ ] Detail sheet toggles items on their scheduled date; progress matches current week
- [ ] Validation + error/retry states

## Progress Tracker

- [ ] `/dashboard/progress-tracker` — weight chart/card, consistency dots/streak, nutrition, workouts, habits, milestones
- [ ] Log weight (create/update same day) → totals/trend refresh; weight drives targets elsewhere
- [ ] No-weigh-in and empty plan states render
- [ ] Streak matches Dashboard streak

## Settings

- [ ] `/dashboard/settings` — profile fields render; save validates (age/weight/height/name)
- [ ] Profile save updates targets preview + banner state on Dashboard
- [ ] Week start day, theme (light/dark/system) persist
- [ ] Manage account opens Clerk profile
- [ ] Export data downloads JSON containing profile, targets, preferences, progress, meals (with `reviewedAt`), exercise plans (with completions)

## Notifications / email (from Phase 3–4)

- [ ] Bell hydrates from persisted notifications; unread count; mark one/all read persists after reload; item click navigates
- [ ] Welcome email sent after onboarding (Resend configured)
- [ ] Cron endpoint rejects missing/wrong secret; hourly job creates weekly recap/meal reminder/weigh-in nudge once per dedupe key; email prefs honored

## APIs (curl/browser with session cookie)

- [ ] `GET /api/dashboard/overview?date=YYYY-MM-DD` — 200 shape (todayMeals, exercise, weeklyData, stats)
- [ ] `GET /api/meals?from=&to=` / `POST /api/meals` / `GET|PATCH|DELETE /api/meals/[id]`
- [ ] `POST /api/meals/[id]/duplicate` (default + `{ asPlanned: true }`), `POST /api/meals/[id]/visual`
- [ ] `POST /api/meals/parse` — draft + clarifying questions; 400 validation; 429 rate limit
- [ ] `GET /api/exercise-plans?date=` / `POST /api/exercise-plans` / `GET|PATCH|DELETE /api/exercise-plans/[id]?date=`
- [ ] `PATCH /api/exercise-plans/[id]/items/[itemId]` — `{ completed, date }`; `POST /api/exercise-plans/seed`
- [ ] `GET/POST /api/progress` / `PATCH|DELETE /api/progress/[id]`
- [ ] `GET /api/users` / `POST /api/users` / `GET|PATCH /api/user` / `GET|PATCH /api/user/preferences` / `GET /api/user/export`
- [ ] All protected APIs return 401 unauthenticated; invalid bodies return 400; unknown ids 404; never expose `userId`/emails in errors/logs

## Quality gates

- [ ] `npx tsc --noEmit` — clean
- [ ] `npm run lint` — 0 errors
- [ ] `npm test` — all suites pass
- [ ] `npm run build` — succeeds
- [ ] Light/dark + 375px/768px/1280px layouts checked
- [ ] Console has no app errors; logs contain no secrets/PII
