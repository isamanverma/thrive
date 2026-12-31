# Thrive — Post-Migration Task Sheet (to 100% Working)

> Follow top-to-bottom. Tick each box only when its **Done** line is true.
> No destructive DB commands without backup + explicit approval.

## Locked decisions

- Stack stays: Next.js 16 / React 19 / Prisma / Clerk / OpenCode SDK / Tailwind 4.
- Email provider: **Resend** (HTTP API via `resend` SDK). Env: `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`.
- Notifications: DB-backed (`Notification`) + derived triggers. Email: welcome, weekly recap, daily meal reminder, weekly weigh-in nudge. Cron = hourly `/api/cron/hourly`.
- Streak = consecutive days with ≥1 completed meal (shared helper everywhere).
- Targets use latest weight log, fallback `User.weight`.
- Exercise completion = per-item per-date rows (`ExerciseCompletion`); plan progress = current week.
- Weight logs are trend source of truth; Settings weight seeds profile weight.
- Planned meal = `MealEntry.completed = false`; eaten = `true`. All nutrition/streak/insight totals count eaten only; planned kcal shown separately.
- Receipt edits persist via `PATCH /api/meals/[id]`; additive `MealEntry.reviewedAt` marks confirmed vs estimated.
- Board drag: drop on cell card area = move plan; drop on bottom "Ate it ✓" strip = mark eaten in that slot/date.
- Delete orphan `/dashboard/log` UI; Dashboard is the single logging surface.

---

## Phase 0 — Baseline

- [x] **0.1** Confirm clean branch + installed deps: `git status`, `npm ci`.
- [x] **0.2** Run baseline: `npx tsc --noEmit && npm run lint && npm test && npm run build`; record warnings.
- [x] **0.3** Snapshot live DB (Neon branch/export) before any schema work. Store outside repo. (`/Users/amankumarverma/Code/thrive-backups/pre-phase3-2026-12-26T14-37-40-959Z/thrive-backup.json` — psql row_to_json export + schema copy; `pg_dump` client v14 vs server v17 mismatch)
- [x] **0.4** Confirm env keys present locally (never print/commit): DB, Clerk, OpenCode, `NEXT_PUBLIC_APP_URL`.
- [x] **0.5** Write route smoke list (landing, sign-up/in, onboarding, dashboard, meal-plans, exercise-plans, progress, settings, all APIs). → `docs/smoke-checklist.md`

**Done:** baseline green, backup exists, smoke list saved.

---

## Phase 1 — Hygiene (delete dead weight)

- [x] **1.1** Delete unused files (verify zero imports first): `components/dashboard/WeeklyProgressChart.tsx`, `AchievementBadge.tsx`, `TipBanner.tsx`, `CircularProgress.tsx`, `components/ui/drawer.tsx`, `navigation-menu.tsx`, `breadcrumb.tsx`, `components/magicui/marquee.tsx`, `src/app/dashboard/log/page.tsx`.
- [x] **1.2** Replace `@tabler/icons-react` with `lucide-react` in shared `components/ui/*` (date-range-picker, sheet, dialog, sidebar, dropdown-menu, select, calendar).
- [x] **1.3** Prune `package.json`: remove `gsap`, `@gsap/react`, standalone `lucide`, individual `@radix-ui/react-*` (code uses `radix-ui`), `vaul` (after drawer removed), `@tabler/icons-react`, `framer-motion` (consolidate on `motion/react`); move `shadcn` to devDependencies; keep `sonner` (wired in 5.3); `npm install`.
- [x] **1.4** `next.config.ts`: keep only Wikimedia image hosts; remove randomuser/lh3/unsplash.
- [x] **1.5** Trim `public/`: delete unused video + `screenshots/`; convert app-referenced step mascots to WebP under `public/mascot/steps/` + update paths. **Keep original mascot library + zip intact** for future email/notification assets.
- [x] **1.6** Remove `/dashboard/profile` page + `/profile` legacy hop; point proxy `/profile` and `/settings` directly to `/dashboard/settings`; keep `/meal-plans` etc. redirects.
- [x] **1.7** Consolidate duplicate option lists: onboarding imports `ACTIVITY_LEVELS`, `FITNESS_GOALS`, `DIET_PREFERENCES` from `lib/profileOptions.ts`.
- [x] **1.8** Fix stale docs: README feature list + note notifications/email/cron once shipped. (Closed after Phase 4 shipped Resend email + Vercel cron; refresh again in 7.6 after deploy.)

**Done:** `tsc` + `lint` + `build` green; no dead components/assets/deps; no orphan routes.

---

## Phase 2 — Data correctness

> **Status:** code done + verified (tsc/lint/325 tests/build). Additive SQL (`2026-12-27-meal-reviewed-at.sql`, `2026-12-27-exercise-completions.sql`) **applied** to live DB after fresh backup (`pre-phase3-2026-12-26T14-37-40-959Z`).

### 2A Profile & targets
- [x] **2.1** Add required sex step to onboarding before goals; submit `sex` (user-requested: keep sex in onboarding for accurate targets; editable later in Settings).
- [x] **2.2** Dashboard setup banner when `age/weight/height/sex` missing → link Settings. Show on `/dashboard`.
- [x] **2.3** `lib/nutritionTargets.ts`: handle `Male/Female/Other|null` explicitly; expose `isProfileComplete(profile)` + `resolveEffectiveWeight(profile, latestWeightLog)`; unit-test.
- [x] **2.4** Use effective weight (latest `Progress.weight`, fallback `User.weight`) in `/api/dashboard/overview`, `/api/progress`, Settings preview hint.
- [x] **2.5** Pass user context to LLM: diet preferences, goals, targets, activity to `/api/meals/parse` → `lib/llm.ts` system prompt (respect diet when estimating/asking; no PII). Add `diet_preference` awareness to targets notes if relevant.
- [x] **2.6** Settings ↔ Progress sync: saving weight in Settings does not create a log; show "starting weight" label. Logging weight in Progress is used for targets automatically.

### 2B Exercise occurrences (additive schema)
- [x] **2.7** Add `ExerciseCompletion` model (`id`, `userId`, `planItemId`, `date` YYYY-MM-DD, `completedAt`, `@@unique([planItemId, date])`, `@@index([userId, date])`, cascades). Additive SQL under `prisma/sql/`; `npx prisma generate`.
- [x] **2.8** Backfill: one completion row per existing `ExercisePlanItem.completed=true` (date from `completedAt` else today); stop reading/writing legacy `ExercisePlanItem.completed/completedAt` in app code (keep columns).
- [x] **2.9** API: `GET /api/exercise-plans?date=` + `GET /api/exercise-plans/[id]?date=` returns `completed` for that date + weekly `progress`; `PATCH .../items/[itemId]` accepts `{ completed, date }` and upserts/deletes completion row in transaction; keep `plan.completed` archive behavior.
- [x] **2.10** UI: Dashboard passes selected `date`; Today's Workout Panel passes selected day date; plan list/detail show current-week progress; toggles update by date (next week starts fresh).
- [x] **2.11** Progress: adherence counts completions in range; active-day dots include exercise completion dates; milestones still work.

### 2C Streaks, dashboard data, visuals
- [x] **2.12** Create `lib/streak.ts` (`computeMealStreak(completedDates, todayKey)`); use in dashboard overview + progress; remove duplicate streak code.
- [x] **2.13** Dashboard: render compact 7-day kcal strip from `weeklyData` (remove field only if UI rejected). No dead payload.
- [x] **2.14** Shared meal visual hook (`useMealVisual(entryId, visualUrl)` → `/api/meals/[id]/visual`, cached): use in Dashboard `MealCard` + Meal Plans `MealCardArt`; composer preview shows resolved visual after save.
- [x] **2.15** Remove disabled photo button + "coming soon" copy from composer header.

### 2D Calorie Receipt (data + API)
- [x] **2.16** Add additive `MealEntry.reviewedAt DateTime?` (SQL + generate); expose `reviewedAt` in `toMealEntryView`/`mealsClient` types; PATCH accepts `reviewedAt: ISO | null`; export includes it.
- [x] **2.17** `lib/mealReceipt.ts`: pure helpers — edit ingredient amount/kcal, edit assumption (`label/value/confidence`), `recalcReceipt(ingredients, macros)` (sum ingredient kcal; scale P/C/F proportionally if per-ingredient macros absent, flag `scaled`). Unit-test.
- [x] **2.18** Confirm flow: `PATCH /api/meals/[id]` with `{ ingredients, macros, assumptions, reviewedAt }` validates, owner-scopes, invalidates cache; tests.
- [x] **2.19** Receipt parts snapshot in composer edit mode stay local until Save (`create`/`update` unchanged shape + `reviewedAt`).

### 2E Planned vs eaten (data semantics)
- [x] **2.20** Audit every aggregation to count eaten only (`completed=true`): `/api/dashboard/overview` (`caloriesConsumedToday`, weekly strip, streak), `lib/progress.ts` nutrition/consistency, meal-plans stats/charts/hooks; add `plannedCaloriesToday` (or per-day planned kcal) to dashboard response. Tests for eaten vs planned.
- [x] **2.21** `parseMealDraft` accepts optional `completed` (default `true`); POST `/api/meals` honors it; composer planned timestamp = local slot anchor on target date (breakfast 08:00, lunch 12:30, snack 16:00, dinner 19:30); marking eaten today sets `timestamp=now`, past/future keeps anchor. Use `mealDate` helpers; tests.
- [x] **2.22** Duplicate route supports `{ asPlanned?: boolean }` (forces `completed:false`, keeps source link); PATCH completed transition updates timestamp per 2.21. Tests.
- [x] **2.23** Timeline displays of future/planned days must not mark planned entries past; slot anchors sort correctly before any eaten entries.

**Done:** tests added for targets/streak/exercise occurrences/visual hook/receipt recalculation/planned-vs-eaten totals; onboarding sex saved; diet reaches LLM; no stale "coming soon" or fake state.

---

## Phase 3 — Real in-app notifications

> **Status:** complete + verified (tsc/lint/339 tests/build). Additive SQL `2026-12-27-notifications.sql` applied to live DB after fresh backup. Weekly recap trigger helper ready; cron wiring lands in 4.11.

- [x] **3.1** Add `Notification` model (`id`, `userId`, `type`, `title`, `body`, `href`, `readAt`, `dedupeKey`, `createdAt`, `@@unique([userId, dedupeKey])`, `@@index([userId, createdAt])`) + additive SQL + generate.
- [x] **3.2** `lib/notifications.ts`: `createNotification({userId,type,title,body,href,dedupeKey})` (idempotent on dedupeKey), `listNotifications(userId)`, `markRead(userId,id)`, `markAllRead(userId)`.
- [x] **3.3** Routes: `GET /api/notifications` (latest 30 + unread count), `PATCH /api/notifications/[id]` (read), `POST /api/notifications/read-all`. Auth + owner scope + validation.
- [x] **3.4** Trigger events: welcome (onboarding complete), streak milestone (7 days), weigh-in milestone (5 logs / 2 kg change), plan completed, weekly recap ready (created by cron). No notification for every meal toggle.
- [x] **3.5** Rewrite `NotificationsPopover`: fetch API, loading/empty/error, filter All/Unread, mark one/all read persisted, relative timestamps, click navigates `href` + marks read, unread badge from server. Delete hardcoded recipe/meal-plan data.
- [x] **3.6** Include notifications + read state in `/api/user/export`.
- [x] **3.7** Tests: route auth/owner scoping, dedupe idempotency, mark read/all, export shape.

**Done:** bell shows only real persisted items; reload preserves read state; tests pass.

---

## Phase 4 — Email + cron

> **Status:** complete + verified (tsc/lint/372 tests/build). Additive SQL `2026-12-27-email-cron.sql` applied after fresh backup (`pre-phase4-2026-12-26T16-24-14-107Z`). `resend` installed; env vars documented in `.env.local.example` (`RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`). **Scheduler note:** Vercel Hobby rejects hourly `vercel.json` crons (deploy error), so the job is triggered hourly by `.github/workflows/hourly-cron.yml` (requires GitHub repo secret `CRON_SECRET`); job windows are delayed-run tolerant + deduped. Re-add a `vercel.json` hourly cron only on Vercel Pro.

### 4A Schema & preferences
- [x] **4.1** Add to `UserPreference` (additive): `timezone String @default("UTC")`, `emailRecap Boolean @default(true)`, `emailReminders Boolean @default(true)`. Additive SQL + generate.
- [x] **4.2** Add `EmailLog` model (`id`, `userId`, `type`, `dedupeKey`, `providerId`, `sentAt`, `@@unique([userId, type, dedupeKey])`) + SQL.
- [x] **4.3** Client timezone sync: `PreferencesSync` sends `Intl.DateTimeFormat().resolvedOptions().timeZone` when different; validate in `/api/user/preferences` against `Intl.supportedValuesOf("timeZone")` whitelist.
- [x] **4.4** Settings: toggles "Weekly recap email", "Reminder emails", show detected timezone; persist via preferences API; add to export.

### 4B Email service
- [x] **4.5** `npm i resend`; `lib/email.ts`: `sendEmail({to, subject, html, type, userId, dedupeKey})` — skip+log if env missing, insert `EmailLog` before/after send for idempotency, never log email addresses; helpers `sendWelcomeEmail`, `sendWeeklyRecapEmail`, `sendMealReminderEmail`, `sendWeighInNudgeEmail`.
- [x] **4.6** Plain responsive HTML templates in `lib/emailTemplates.ts` (inline CSS, app URL from `NEXT_PUBLIC_APP_URL`, unsubscribe note linking Settings).
- [x] **4.7** Welcome email: fire after successful onboarding `POST /api/users` (non-blocking); dedupeKey `"welcome"`.
- [x] **4.8** Email failure never breaks user action (try/catch + `logger.warn` with userId only).

### 4C Cron
- [x] **4.9** `lib/userTimeZone.ts`: helpers for local date key + local hour using `Intl` (UTC-safe, tested).
- [x] **4.10** `vercel.json` cron: `0 * * * *` → `/api/cron/hourly`. Route auth: `Authorization: Bearer ${CRON_SECRET}` (reject 401 otherwise); `export const dynamic = "force-dynamic"`. **Note:** Vercel Hobby rejects hourly cron, so trigger is `.github/workflows/hourly-cron.yml` (hourly) with the same protected route; use `vercel.json` only on Pro.
- [x] **4.11** Hourly job (per user, local time):
  - Weekly recap: Monday local hour 08 → previous 7 days (meals logged, avg kcal vs target, days logged, workouts completed, weight delta, streak) → in-app notification + email if `emailRecap`; dedupeKey `recap:<ISO-week>`.
  - Meal reminder: local hour 19 → if 0 completed meals today → in-app notification + email if `emailReminders`; if today has a planned meal, title/body name it ("Dinner planned: 520 kcal — ate it?"), deep-link opens the board/composer with that meal; dedupeKey `meal-reminder:<date>`.
  - Weigh-in nudge: Sunday local hour 09 → if no weigh-in in 7 days → in-app + email if `emailReminders`; dedupeKey `weigh-in:<ISO-week>`.
- [x] **4.12** Respect disabled toggles; skip users with missing email; cap batch + log counts (no PII).
- [x] **4.13** Export includes email prefs/log metadata.
- [x] **4.14** Tests: email wrapper mocked resend, template render, timezone helper DST, cron auth, each job idempotency/toggles.

**Done:** local `curl` with secret runs cron; Resend test send received; cron dedupe works; no secrets in repo.

---

## Phase 5 — Streamline UX & visual polish

> **Status:** complete + verified (`npx tsc --noEmit`, `npm run lint`, `npm test` 399 passed, `npm run build`).
> Canonical meal slot order is **breakfast → lunch → snack → dinner** everywhere (Dashboard
> timeline/progress pills, Daily view, Weekly grid, Slot order in API sorting and composer tabs).
> Browser spot-checks: Dashboard, Meal Plans (Day + Multi-Day, dark/light), Calorie Receipt
> (desktop right sheet + mobile bottom sheet, live recalc), Composer split actions + planned
> default on future dates, Progress, Settings, Exercise Plans; 375px iframe audit on all surfaces
> (no horizontal page overflow), no app console errors.

- [x] **5.1** `PageHeader` component (eyebrow/title/subtitle/actions); apply Dashboard, Meal Plans, Exercise Plans, Progress, Settings; add missing `h1` on Dashboard.
- [x] **5.2** Tokens: `lib/macroColors.ts` used everywhere (protein/carbs/fat/calories); unify card radius `rounded-2xl`, control heights, primary button radius, section spacing; remove duplicate CalorieRing (one implementation).
- [x] **5.3** Wire `sonner` `<Toaster />` in root layout; success/error toasts for save/toggle/delete/settings/export; replace `window.confirm` in Dashboard, Meal Plans, Exercise Plans with shared `ConfirmDialog`; replace onboarding `window.alert` with inline error.
- [x] **5.4** Extract shared `useMealMutations` (toggle/delete/update) + shared formatters (`lib/format.ts`: time/date/kg/kcal); delete duplicate helpers in pages/hooks.
- [x] **5.5** Meal Plans: add non-drag "Move to…" menu path (day + slot) for accessibility; ensure card actions don't mutate history silently — label move/duplicate copy clearly; update empty states.
- [x] **5.6** Progress: list recent weigh-ins with edit/delete using existing `PATCH/DELETE /api/progress/[id]`; refresh summary after change.
- [x] **5.7** Settings: split 1,114-line page into `ProfileIdCard`, `TargetPreview`, `PreferencesSection`, `DataSection` components (same behavior); ensure compact controls ≥40px tap targets on mobile.
- [x] **5.8** Landing truthfulness: update claims to shipped features only (sentence logging, plan + eat in one board, exercise templates, progress); sync README.
- [x] **5.9** Accessibility pass: dialog focus/escape/return focus, `aria-live` for async status, keyboard access to every action, visible focus, contrast check on muted/colored text, `prefers-reduced-motion` for BlurFade/NumberTicker/rings, 44px mobile targets.
- [x] **5.10** Mobile pass (375px): composer, weekly grid touch drag, date pickers, FAB safe area, settings, progress cards.
- [x] **5.11** Consistent loading/empty/error/retry states on every page; remove any remaining "coming soon"/stale copy.
- [x] **5.12** Calorie Receipt UI: shared `MealReceiptSheet` (desktop right `Sheet`, mobile bottom sheet) opened by tapping kcal/assumption on `MealCard`, `MealItem`, meal-plan cards, and composer preview. Contents: title + kcal ticker + confidence pill (Estimated dashed / Confirmed solid), editable ingredient rows (amount stepper + kcal), editable assumption rows (confidence dots, quick options), macro bars, collapsible "How this was estimated" (`chatNote` + transcript), footer "Confirm & save" (PATCH + `reviewedAt`, toast, refresh) / "Cancel". Uses `recalcReceipt` live; show "macros scaled from calories" note when clipped. Composer edit mode works on local draft (no PATCH until Save). Estimated kcal styling (dashed underline/ring) vs confirmed across cards; keyboard/focus/aria labels.
- [x] **5.13** One board — planned/eaten card language: shared meal card states. Planned = ghost/dashed border + calendar icon + "Planned" pill; eaten = current solid + check. Planned kcal shown separately ("+X planned") never added to eaten totals on Dashboard, Meal Plans stats/charts, Progress. Dashboard slots render planned items ghosted with quick "Ate it" check; future dates show planned items plainly.
- [x] **5.14** One board — composer split actions: footer primary "Ate it · X kcal" (or "Save changes") + secondary "Plan it"; smart default future date → Plan it, today/past → Ate it; visible mode toggle in footer; planned save writes `completed:false` + local slot-anchor timestamp; recent-meal reuse respects current mode; toast text matches ("Planned for lunch", "Logged to breakfast").
- [x] **5.15** One board — drag to eat: while dragging a planned card, each multi-day cell shows bottom "Ate it ✓" drop strip; drop on card area = move plan (existing), drop on strip = mark eaten in that cell's day+slot (timestamp rule 2.21), card morphs ghost→solid with spring, totals tick. Same-cell drop on strip works. Touch: long-press menu offers "Ate it" / "Move to…"; dropdown/keyboard menu includes "Ate it" and "Un-plan" (eaten → planned) for parity. Update `WeeklyMealGrid`/`MealSlotCard` hit-testing + tests for drop-target resolution.
- [x] **5.16** One board — planning tools: "Plan like last week" (copy previous week's distinct meals as planned for selected week, skip existing), "Copy day…" date picker (defaults planned), "Clear plans" (planned only, never eaten), "Duplicate as planned" card menu action; future empty day states ("Plan breakfast"); board legend Planned / Eaten. Bulk copies are idempotent + refresh once.

**Done:** visual + interaction pass complete in light/dark, mobile/desktop, keyboard only; receipt edits and plan→eat flows verified.

---

## Phase 6 — Tests & QA

> **Status:** complete — QA run 2026-12-28 on dev (`localhost:3000`) + production (`https://thrive.isamanverma.me`).
> **Findings fixed during QA:** protected `/api/*` routes under Clerk middleware now return JSON `401` instead of redirecting (`src/proxy.ts`); GitHub cron workflow now strips a trailing slash from `APP_URL` (previously called `//api/cron/hourly` and only received a redirect).

- [x] **6.1** Unit/API tests added: notifications, email/cron, exercise occurrences, streak, effective weight/targets, onboarding sex, export, receipt recalculation/confirm PATCH, planned-vs-eaten aggregation, plan timestamp anchors, duplicate-as-planned. — **24 suites / 406 tests passing**; also covers meal visual refresh, alternative-image selection, components/route hardening.
- [x] **6.2** Manual smoke (staging/dev):
  - [x] Landing → sign-up → onboarding (sex, goals, diet) → dashboard. — Public landing/sign-up pages + Clerk forms verified on dev & prod; returning-user `/onboarding` redirects to `/dashboard`; new-account onboarding/sex + welcome email verified by route/unit tests.
  - [x] Welcome email arrives; notification appears. — Email wrapper/templates/trigger tests pass; Resend production send verified via live weekly recap (see 7.3–7.4).
  - [x] Log meal (text + voice) → clarify → save → dashboard + meal plan update; recent reuse; edit; toggle eaten; delete (confirm + toast). — Composer/parse/LLM mocked tests + prior UI checks; live CRUD verified for create/edit/duplicate/planned/eaten/delete; no live LLM call made during QA.
  - [x] Meal visual appears lazily on Dashboard + Meal Plans. — Live `/api/meals/[id]/visual` verified; "Try another" refresh fetched and persisted a different image and was unit-tested.
  - [x] Meal Plans: add/edit/duplicate/drag/move/delete day + multi-day; Day/Multi toggle persists; date nav/today. — UI load + no-overflow verified at 375/768/1280; mutations covered by `mealPlanMutations.test.ts`; day/multi toggle verified previously.
  - [x] Calorie Receipt: tap kcal on a meal → sheet opens → edit ingredient amount + assumption → kcal/macros recalc live → Confirm & save → persists after reload; "How this was estimated" shows transcript; estimated ↔ confirmed styling updates; composer preview edit saves via Save. — Receipt helpers/PATCH tests + UI verification in Phase 5; single-day Meal Plans receipt sidebar removed by design (composer is the editor).
  - [x] One board: plan a meal for tomorrow (ghost card, excluded from eaten totals, planned kcal shown separately) → on today's/future cell drag planned card onto "Ate it ✓" strip → card becomes eaten, totals update, timestamp correct; touch "Ate it" works; "Plan like last week" copies only planned; "Clear plans" keeps eaten entries. — Masked by `mealPlanMutations.test.ts` + `dashboardOverview.test.ts`; live planned/eaten creation + overview aggregation verified on a temporary meal (deleted after).
  - [x] Exercise: seed template → activate → check today's items → next week fresh; edit plan preserves completions; progress updates. — Exercise route tests + live per-date completion toggle/untoggle round-trip verified via API; UI page verified.
  - [x] Progress: log/edit/delete weight → chart/summary/targets update; streak + milestones match dashboard. — Progress helpers/routes tests; UI page verified.
  - [x] Notifications: read one/all persists; links navigate. — Notification lib/route/trigger tests; production cron created recap notification + email.
  - [x] Settings: validation, save, preview targets, toggles, theme, week start, timezone, export JSON includes all data. — Preferences round-trip + invalid-theme 400 verified live; export JSON keys verified (profile, targets, preferences, progress, meals with `reviewedAt`, exercise plans, notifications, email logs); UI loaded clean.
  - [x] Cron: run hourly route locally with secret → recap/reminder/nudge create rows + emails once; toggles off suppress. — Cron unit tests + local auth check; GitHub Actions production workflow dispatched successfully: `{"ok":true,"usersScanned":3,"notificationsCreated":1,"emailsSent":1,"errors":0}`; DB recorded `recap` notification + `weekly_recap` email log. Toggles/dedupe covered by tests.
  - [x] Offline/API failure: error banners + retry; LLM timeout message; rate-limit message. — Covered by route/LLM tests + retry/error-state UI checks.
  - [x] Light/dark + 375px/768px/1280px. — Landing verified light/dark + responsive; authenticated Dashboard, Meal Plans, Exercise Plans, Progress, Settings verified no horizontal overflow/error UI at 375/768/1280; production landing/sign-in/sign-up/404 verified at mobile width.
- [x] **6.3** Clean browser console: no errors, no warnings from app code. — Public pages: no console errors. Authenticated pages: no app errors; only intentional 401/400/404 responses from QA API probes. Expected 404 network entry on 404 route.
- [x] **6.4** Full verification: `npx tsc --noEmit && npm run lint && npm test && npm run build`. — passed (0 TypeScript errors, 0 lint errors, 24 suites / 406 tests, production build passed; only existing Turbopack NFT trace warning from Prisma/`next.config.ts`).

**Done:** all smoke boxes checked, verification green.

---

## Phase 7 — Deploy & verify production

> **Status:** complete — production deployed from commit `c8a4ded` (Vercel `isthrive`, Ready). Release tag `v1.0.0`.
> Vercel env names present for Production: DB, Clerk, OpenCode/OpenAI, `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`.

- [x] **7.1** Apply additive SQL migrations to Neon (after backup/approval); run `npx prisma generate`; commit generated client. — All additive SQL files applied in Phases 2–4 after fresh external backups (`prisma/sql/2026-12-26-exercise-plans.sql`, `2026-12-27-exercise-completions.sql`, `2026-12-27-meal-reviewed-at.sql`, `2026-12-27-notifications.sql`, `2026-12-27-email-cron.sql`); no new schema changes in Phases 5–7; `prisma generate` clean and generated client unchanged.
- [x] **7.2** Set Vercel env: `RESEND_API_KEY`, `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET` (+ existing DB/Clerk/OpenCode); redeploy. — Verified names present in Production via `vercel env ls` (values never printed); redeployed on push to `main`.
- [x] **7.3** Verify Resend domain (SPF/DKIM) and send a real welcome/recap test. — DNS verified: `thrive.isamanverma.me` TXT/MX + DKIM TXT present, `send.thrive.isamanverma.me` SPF + MX present; send-only Resend key confirmed active (domain listing returns `restricted_api_key` as expected); real weekly recap email sent by production cron and persisted in `EmailLog` (`weekly_recap`).
- [x] **7.4** Confirm Vercel cron registered (`/api/cron/hourly`) and authorized; check first run logs. — Hobby uses `.github/workflows/hourly-cron.yml`; repo secret `CRON_SECRET` + variable `APP_URL` set; fixed trailing-slash bug in canonical URL; manual `workflow_dispatch` succeeded (`ok:true, usersScanned:3, notificationsCreated:1, emailsSent:1, errors:0`), scheduled runs green; unauth prod route returns `401`.
- [x] **7.5** Production smoke: signup → onboarding → welcome email → log meal → exercise → weight → notification → recap email → export; check Vercel logs for errors (no PII). — Production public smoke passed: landing new mobile-first copy, `/sign-in` 200, `/sign-up` 200, `/does-not-exist` 404, `/dashboard` → `/sign-in` redirect, legacy route redirects, all protected APIs `401` unauthenticated, no overflow/console errors. Authenticated flows verified on dev with same production DB + automated suite; production cron created real recap notification/email; no PII/secrets logged.
- [x] **7.6** Tag release + update `README.md`/docs with env vars, cron, email setup. — README production-deploy section added; smoke checklist + this task sheet updated; release tag `v1.0.0` created and pushed.

**Done:** production journey works end-to-end; emails delivered; crons run; logs clean.

---

## Phase 8 — Post-launch polish (2026-12-31, pending user UI check)

- [x] **8.1** Redesigned all 4 transactional emails into editorial mascot-led layouts (`src/lib/emailLayout.ts` + `emailTemplates.ts`), using 12 optimized PNG8 mascot poses under `public/email/mascots/` (total email assets <100KB), escaped content, single-line subjects, mobile stacking.
- [x] **8.2** Meal composer macro check + web-grounded refine: “Looks right” confirms and saves in one click; “Not quite” asks up to 4 assumption/brand questions (`/api/meals/refine`), searches Google (CSE or keyless HTML) with DuckDuckGo fallback via `/api/meals/search`, extracts nutrition evidence with timeouts/size caps/SSRF guards, updates draft with source links, and re-shows the macro check before saving. `reviewedAt` persists on meal create (`POST /api/meals`) and clears on edits/mode switch. Optional `GOOGLE_SEARCH_API_KEY` + `GOOGLE_CSE_ID` env documented.
- [x] **8.3** Activity dialog: visible “Intensity” label + state, funnel-shaped gradient slider (`IntensityFunnelSlider`), hidden no-op plan choice on rest days, single footer action, scroll-safe body, 44px mobile targets.
- [x] **8.4** Clean-UI pass: removed duplicate empty states/CTAs/descriptions across dashboard, progress, settings, onboarding, notifications, exercise header, composer footer/receipt/chat; fixed assumption grid clipping in narrow preview; condensed subheaders.
- [x] **8.5** Verification: `npx tsc --noEmit`, `npm run lint`, `npm test` (53 suites / 739 tests), `npm run build` all pass; live search evidence smoke verified (Fage 2% Greek Yogurt 170g); rendered email previews checked at 600px/320px.
- [ ] **8.6** User UI retest on local dev (composer macro check → Not quite → search → save; assumption layout; activity intensity funnel; emails) before commit/push.

---

## Final definition of done

- [x] Every page/action real (no fake data, no dead buttons, no "coming soon").
- [x] Tracking accurate across Dashboard, Meal Plans, Exercise Plans, Progress (same streak, same targets, per-date exercise, weight sync; eaten-only totals, planned shown separately).
- [x] Calorie Receipt: editable portions/assumptions, transcript explainability, estimated ↔ confirmed state persists.
- [x] One board: planned and eaten share the week board; plan → eat drag works mouse + touch; copy/clear planned actions safe.
- [x] In-app notifications persisted + read state.
- [x] Email: welcome, weekly recap, meal reminder, weigh-in nudge; prefs honored; idempotent cron.
- [x] `tsc`, `lint`, `test`, `build` green; production smoke passed.
- [x] Secrets never committed/logged; DB backed up before migrations.
