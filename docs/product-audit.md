# Thrive — Product, Journey & Polish Audit

_Reviewed against the working tree on 2026-12-26._

## 1. What Thrive is today

Thrive is a single-user nutrition + training companion:

- Describe a meal in plain language (text or browser voice) → LLM turns it into a structured `MealEntry` with ingredients, macros, assumptions, and up to 5 calorie-focused clarifying questions → save to a day/slot.
- See today's meals and remaining calories/macros on a dashboard, review and rearrange meals in a day/multi-day planner, follow weekly exercise plans, and track weight/consistency/milestones on a progress page.
- Everything is per-account (Clerk + Postgres/Prisma), cached via optional Redis, with JSON export and light/dark/system theming.

---

## 2. Feature inventory (what exists today)

### 2.1 Public / marketing (`/`)

- Landing page with hero, product story, week-plan preview, training templates, targets, progress, FAQ, final CTA.
- Light/dark theme toggle, responsive nav, sign-up/sign-in entry points.
- `component: src/components/landing/*`, illustrated with mascot assets.

### 2.2 Auth & onboarding

- Clerk sign-in/sign-up pages; middleware (`src/proxy.ts`) protects `/dashboard/**`, `/onboarding`, legacy path redirects, and user APIs.
- `UserCheck` guard: verifies user exists in DB, redirects to onboarding, handles pending-sync fallback and retries.
- 6-step onboarding wizard: age, weight, height, fitness goals (multi), activity level (single), diet preferences (multi). Number keys select, Enter continues, ⌘/Ctrl+←/→ navigates; mascot per step; progress bar.

### 2.3 Dashboard (`/dashboard`)

- Date navigator (prev/next + day picker).
- Today's meal timeline grouped into Breakfast / Lunch / Snack / Dinner with per-slot completion state and "Log <slot>" empty states.
- Per meal: toggle eaten (optimistic), edit (opens composer with draft), delete (confirm), calories, timestamp, thumbnail.
- Daily progress panel: remaining/over kcal vs target, calorie ring, meals eaten by slot, exercise completion %, planned minutes.
- Exercise section for the selected date: active plan's items for that weekday, checkbox completion, plan name, link to plans; rest-day and no-plan states.
- Mobile floating "+" FAB; desktop "Log meal" button.
- Loading skeletons, error banner with retry, empty states.

### 2.4 Meal composer (LLM logging modal)

- Used from dashboard, meal planner, and `/dashboard/log`.
- Chat-first flow: free-text description → `/api/meals/parse` (OpenAI SDK → OpenCode API, JSON mode, `reasoning_effort: none`, 20 s timeout, max 2 clarification turns).
- Clarifying questions: up to 5, food-specific, 2–4 options each with `caloriesDelta` badges.
- Live preview card: title, date/time, kcal, macro breakdown, ingredient lines with per-item kcal, assumptions (amber list).
- Recent meals (last 7 days, up to 6 shown): one-tap "same as" reuse.
- Browser speech-to-text mic (graceful unsupported message).
- Slot tabs; edit existing entries; saves with `chatNote`, `transcript`, `sourceEntryId`; rate limiting server-side.
- Photo button present but disabled ("coming soon"); visual slot in preview shows "No visual yet".

### 2.5 Meal Plans (`/dashboard/meal-plans`)

- Header: prev/next/today, single-date or date-range picker, Day / Multi-Day toggle, "Log meal".
- **Day view:** horizontal 6 AM–10 PM timeline with slot lanes and cards; add/edit/toggle/delete; side nutrition summary (calorie ring, macro bars, status headline, insight, weekly macro chart).
- **Multi-day view (up to 7 days):** responsive grid, per-day stats + weekly averages.
- Card actions (mouse + touch): drag to move between day/slots, duplicate whole card, delete card or individual entry, dropdown + right-click context menus.
- View state persisted to localStorage; desktop default 7 days, phone default 3 days; honors `weekStartDay` preference.
- Lazy meal artwork: `/api/meals/[id]/visual` resolves a food photo via Wikipedia/Wikimedia, cached in memory + Redis.
- Loading, refreshing overlay, mutation error alert with dismiss.

### 2.6 Exercise Plans (`/dashboard/exercise-plans`)

- Starter templates (6): Full Body Strength, Morning Cardio Blast, Yoga Flow, HIIT Circuit, Core Strength, Evening Stretch; seed all starter plans endpoint.
- Create/edit custom plan: name, focus, difficulty, duration, frequency/week, description, and per-item day (Mon–Sun), name, category (strength/cardio/flexibility/hiit/mobility), muscle group, sets, reps, duration, calories, notes.
- Today's workout panel: week strip, day selection, plan identity, active badge, "Make active", item checklist, progress %.
- Plan list + detail sheet: progress bar, grouped schedule, active/complete states, edit, mark complete, delete.
- Validation, busy states, cached client fetch, optimistic-ish toggles, error/retry states.

### 2.7 Progress Tracker (`/dashboard/progress-tracker`)

- Last 8 weeks (`/api/progress`, cached, configurable days 7–365).
- Weight card: latest weight (or profile fallback), net change, 8-week min–max, weigh-in count, latest date, responsive SVG trend chart.
- Log weight dialog: date, weight (1–500 kg), notes; creates or updates same-day entry.
- Consistency card: 30-day activity dots, meal-logging streak, active-plan workout progress + link.
- Nutrition card: today's consumed vs target, calorie bar, macro bars, meal counts.
- Habits card: meals eaten today, exercises done/planned (rest-day copy).
- Milestones: 7-day streak, 2 kg change, 5 weigh-ins, with earned state and "Next".

### 2.8 Settings (`/dashboard/settings`)

- Profile ID card: display name, read-only email, age, sex, weight, height, activity level, fitness goals (multi), diet preferences (multi); inline validation, dirty/saved indicator, save button.
- Live daily-target preview: Mifflin-St Jeor × activity × goal, protein/carbs/fat split, macro proportion bar, BMI + category.
- Planner & appearance: week start day, theme (synced with sidebar theme toggle and persisted).
- Account & data: Clerk "Manage account", JSON export of profile + targets + preferences + meals + progress + exercise plans.
- `/dashboard/profile` simply redirects to settings.

### 2.9 Orphan / auxiliary page

- `/dashboard/log`: standalone "Log meal" page for today with 4 stat tiles (target, logged, remaining, macros), full entry list with ingredients, edit/toggle/delete and composer. Not linked from the sidebar or anywhere else in the app.

### 2.10 Backend & platform

- **Meals API:** `GET/POST /api/meals`, `GET/PATCH/DELETE /api/meals/[id]`, `POST /api/meals/[id]/duplicate`, `POST /api/meals/[id]/visual`, `POST /api/meals/parse`.
- **Exercise API:** `/api/exercise-plans` (GET/POST), `/api/exercise-plans/[id]` (GET/PATCH/DELETE), `/api/exercise-plans/[id]/items/[itemId]` (PATCH), `/api/exercise-plans/seed` (POST).
- **Progress API:** `/api/progress` (GET/POST), `/api/progress/[id]` (PATCH/DELETE).
- **User API:** `/api/users` (POST/GET onboarding + sync), `/api/user` (GET/PATCH profile), `/api/user/preferences` (GET/PATCH), `/api/user/export` (GET).
- **Dashboard API:** `/api/dashboard/overview?date=` (week meals, day's items, weeklyData, stats, targets, streak, exercise; Redis-cached 1 h with user cache versioning).
- Infrastructure: Prisma schema (`User`, `UserPreference`, `Progress`, `MealEntry`, `ExercisePlan`, `ExercisePlanItem`), Redis helper with fail-fast circuit breaker, structured logger, telemetry shim, validation modules, Jest suite (~228 tests).
- Theming: next-themes + DB-synced preference; app sidebar with Dashboard, Meal Plans, Exercise Plans, Progress Tracker, Settings, theme segmented control, profile card.

---

## 3. User journeys (end-to-end map)

### J1. New user acquisition → first log

1. Landing page → **Start free** → Clerk sign-up.
2. `UserCheck` sees no DB user → `/onboarding`.
3. 6 questions (age/weight/height/goals/activity/diet) → `POST /api/users` → `/dashboard`.
4. Dashboard shows fallback-derived daily target (sex not collected yet → averaged BMR constant), empty meal slots and "No active exercise plan yet".
5. User clicks **Log meal** → composer → describe → clarify → Save → timeline + progress update.

**Friction points:** sex is never asked during onboarding, so targets are approximate until the user discovers Settings; diet is asked but never used; no post-onboarding tour or suggested first actions; no exercise prompt in onboarding.

### J2. Daily logging loop (core habit)

1. Open `/dashboard` (today selected).
2. Add meal from a slot or FAB; optionally reuse a recent meal.
3. Answer clarifying questions, review preview, save.
4. Mark eaten later; edit if portion changed; delete mistakes.
5. Watch remaining kcal/ring and exercise checklist update.
6. Switch dates to backfill yesterday.

**Friction points:** delete uses `window.confirm`, no toast/undo; no quick "add again" on dashboard cards (only inside composer's recent list); meal visual is absent on dashboard unless resolved elsewhere; streak is visible only on Progress page, not on the dashboard.

### J3. Weekly planning loop (`/dashboard/meal-plans`)

1. Open Meal Plans; default week (desktop) or 3-day window (phone).
2. Use Day view for a timeline or Multi-Day for the grid.
3. Add meals per slot/date; duplicate a card; drag cards to rearrange days/slots; right-click/dropdown for duplicate/delete.
4. Review daily nutrition summary and weekly macro chart/averages.

**Friction points:** this is a planner for already-logged/eaten entries, not a forward plan (no "planned vs eaten", no suggested week, no copy previous week, no clear whole-day meal plan). The landing page promises "7 days planned at once", which this does not yet do. Dragging whole cards moves/duplicates *logged entries*, which can silently change historical logs.

### J4. Exercise setup & completion

1. `/dashboard/exercise-plans` → empty state → seed starter plans or pick template/build custom plan.
2. Activate a plan; mark items done in Today's Workout Panel or from dashboard.
3. Progress % updates; Progress page shows adherence and activity dots.

**Critical gap:** item completion is a single boolean on `ExercisePlanItem`, with no per-date/per-week occurrence. Once Monday's squat is checked, it stays "completed" every following Monday (and forever in plan progress) until manually unchecked or the plan is edited. The plan is a repeating weekly template, so completion history is not accurate week over week. Also, exercise does not feed calorie targets, and dashboard exercise cards are not grouped by actual session.

### J5. Progress review & weigh-ins

1. `/dashboard/progress-tracker` → see weight trend, consistency dots, streak, today's nutrition, workouts, milestones.
2. **Log weight** → date/weight/notes → chart and net change update.
3. Use milestone hints to decide next action.

**Friction points:** profile weight and weight logs are disconnected (changing weight in Settings doesn't create a log; logging a weight doesn't update profile weight, and targets keep using the old profile weight); streak calculation differs slightly from dashboard (`completed` meals only vs Progress also counting weigh-in dates and exercise completion dates); no edit/delete UI for weight log entries even though PATCH/DELETE endpoints exist.

### J6. Profile, targets, preferences, export

1. Settings → edit profile fields → live target/BMI preview → Save.
2. Change week start or theme (sidebar or Settings).
3. Manage account in Clerk; export JSON.

**Friction points:** saving weight here doesn't sync to Progress; no import/restore; no delete-account flow; export is silent download with no preview; Settings page is a 1,114-line component.

### J7. Error & recovery journeys

- LLM timeout/failure/rate limit → composer shows error, draft preserved; 2-turn cap forces commit.
- No voice support → inline message.
- DB unavailable → onboarding stores pending data in localStorage and `UserCheck` allows dashboard with background sync (complex fallback path).
- Network failures on meal/exercise toggles → optimistic rollback + error banner.
- Empty/loading skeletons exist on every page; error retry buttons on Dashboard/Progress/Exercise; Meal Plans uses alert + dismiss.

### J8. Cross-surface journeys

- **Dashboard ↔ Meal Plans:** same meals, different editing affordances.
- **Dashboard ↔ Exercise Plans:** active plan's day items mirror the Today workout panel.
- **Composer ↔ Recent meals:** reuse any of last 7 days' entries.
- **Progress ↔ Exercise/Settings:** reads active plan and profile weight.

---

## 4. Highest-signal gaps & inconsistencies

1. **Recurring exercise plans don't model occurrences.** Completion is one flag per template item, not per day/week. Progress/adherence/streaks are therefore inaccurate over time.
2. **Diet preference is dead data.** Stored in onboarding/Settings, never read by `nutritionTargets.ts` or `llm.ts`. Goals only nudge calories (lose −15%, muscle/strength +10%); there is no goal-aware macro split and no use of diet in LLM prompting.
3. **Onboarding omits sex**, so initial targets use the averaged sex constant (and the Settings hint "default" may be misleading if metrics are complete but sex is blank).
4. **Landing copy vs product.** "7 days planned at once", planned meals, recipes/templates etc. overpromise relative to the current log-based planner.
5. **Notifications are fake.** Hardcoded array (including a deleted Recipe feature, "Meal Plan Ready", "Mediterranean Quinoa Bowl") with no persistence/backend; filter/read state resets on reload.
6. **Photo logging is a dead button** (disabled, "coming soon"); `visualMode` sketch/photo and composer visuals are unimplemented, while MidJourney-style previews are hinted.
7. **Meal imagery is inconsistent.** Lazy `/api/meals/[id]/visual` resolution only runs inside Meal Plans card art; Dashboard `MealCard` gets `visualUrl ?? ""` and shows a fork icon until something else resolves it.
8. **Profile weight vs Progress logs are two sources of truth** (see J5).
9. **`/dashboard/log` is orphaned** and duplicates Dashboard logging with a different UI/behavior (no delete confirm, different stats/header).
10. **`weeklyData` is computed in dashboard overview but unused by the dashboard UI** (and `WeeklyProgressChart` is unused).
11. **Streak logic duplicated and inconsistent** (`/api/dashboard/overview` counts completed meals only; `lib/progress.ts` also counts weigh-in dates and exercise completions).
12. **No units toggle** — kg/cm only, no lb/ft, despite global audience potential.
13. **No meal search/filter/favorites/custom foods/recipes** — only recent-meal reuse.
14. **No reminders or real notifications**, no weekly recap, no goal-setting beyond onboarding choices.

---

## 5. What to clean up

### Dead code / unused dependencies

| Item | Location | Action |
|---|---|---|
| Unused components | `src/components/dashboard/WeeklyProgressChart.tsx`, `AchievementBadge.tsx`, `TipBanner.tsx`, `CircularProgress.tsx`, `src/components/ui/drawer.tsx`, `navigation-menu.tsx`, `breadcrumb.tsx`, unused magicui (marquee) | Delete after confirming no dynamic imports |
| Unused npm deps | `gsap`, `@gsap/react`, `sonner` (no toasts yet), `lucide` (use `lucide-react`), individual `@radix-ui/react-*` (code uses `radix-ui` umbrella), `shadcn` belongs in devDependencies, `vaul` only serves unused drawer | Prune/relocate; keep if you plan to add toasts/undo (then wire sonner) |
| Mixed icon libs | `@tabler/icons-react` in shared ui + `lucide-react` everywhere else | Standardize on lucide-react |
| Unused image hosts | `next.config.ts` remotePatterns: randomuser.me, lh3.googleusercontent.com, images.unsplash.com | Remove legacy hosts |
| Public asset bloat (~96 MB) | `public/Screen Recording…mp4` (29 MB), `public/screenshots/*` (28 MB), `public/thrive mascots.zip` (15 MB), `public/thrive mascots/` full-res PNGs, `public/thrive mascot*.png` | Delete unused media, keep only referenced assets, convert referenced PNGs to optimized webp, remove spaces from filenames if practical |
| Redundant route | `src/app/dashboard/profile/page.tsx` redirect | Keep for old links or remove from proxy + page if unused |
| Stale notifications data | `NotificationsPopover.tsx` | Replace with real derived notifications (see Streamline) or remove from header |

### Duplication to consolidate

- Meal fetch/mutate/toggle/delete/composer wiring exists separately in `src/app/dashboard/page.tsx`, `src/app/dashboard/log/page.tsx`, `src/app/dashboard/meal-plans/page.tsx`, `hooks/useDashboardData.ts`, `useMealPlanData.ts`. Extract a shared `useMeals`/meal-actions module and one `MealComposerModal` launcher.
- `window.confirm` in Dashboard/Meal Plans/Exercise Plans → shared `ConfirmDialog` (Radix Dialog/AlertDialog) + `sonner` toast with undo for delete.
- `window.alert` in onboarding → inline error state.
- Calorie ring duplicated (`DailyProgressPanel`/`CalorieRing` vs local ring in `NutritionSummary`).
- Macro summation/formatting scattered across dashboard, meal-plans, log, progress; add `lib/macros.ts`.
- Streak calculation duplicated → single `computeStreak` helper shared by overview + progress.
- Date/number formatters repeated (`formatTime`, `formatShortDate`, `formatDateLine`).
- `profileOptions` and onboarding option lists are duplicated; import from one source.
- `MealCard` vs `MealItem` vs log page row all render meal metadata differently; align tokens/typography.

### Oversized files to split

- `src/app/dashboard/settings/page.tsx` (1,114 lines) → section components + form hook.
- `src/components/dashboard/exercise-plans/ExercisePlanFormModal.tsx` (~1,400+ lines) → form sections/rows + validation module.
- `src/app/dashboard/page.tsx` (527 lines), `progress-tracker/page.tsx` (646 lines) → section components.

### Correctness/cleanup fixes

- Remove unused `weeklyData` payload or actually render a weekly mini-chart on dashboard.
- Align dashboard streak with progress streak.
- Fix `visualMode` dead values/fields or use them; wire visual resolution into dashboard cards or resolve lazily on card mount.
- Stop onboarding "diet" being a no-op: either use it in targets/LLM prompts or label it as a future preference.
- `convertTargets` should handle `sex: "Other"`/missing more explicitly and expose "complete your profile" prompt when metrics are missing.

---

## 6. What to streamline (UX)

1. **One logging entry point per context, one source of truth.**
   - Decide what `/dashboard/log` is: either a real "Food log" page (searchable history by date with stats, linked in sidebar) or delete/redirect it into Dashboard. Don't leave two competing today views.
   - Centralize composer open state/date/slot in a provider so any page can call `openComposer({date, slot, entry})`.

2. **Planner clarity: planned vs eaten.**
   - Visually separate "planned" meals (future intent) from "eaten" entries so users understand whether dragging/duplicating edits history or plans. Add a "Copy previous week / day" and "Clear day" action.

3. **Real notifications instead of placeholder.**
   - Derive from data: unlogged meals late in day, streak at risk, streak milestone reached, weekly recap ready, weight goal progress, rest-day reminder. Persist read state in `UserPreference` or a `Notification` table; or start with a computed activity feed and drop the bell until it is real.

4. **Weight sync.**
   - When user logs weight in Progress, offer/perform profile weight update; when user updates weight in Settings, append a same-day Progress entry (or clearly label it as "starting weight"). Remove the split source of truth.

5. **Exercise occurrences.**
   - Add `ExerciseCompletion` (planItemId, date) or a daily log row so each week starts fresh and history/adherence are real. Keep item completion as "done this week/date". Surface weekly history in Progress.

6. **Onboarding → target accuracy.**
   - Add sex selection (skippable) with explanation, show computed target preview at the end of onboarding, and a "finish setting up" card on Dashboard if profile is incomplete.

7. **Unify patterns.**
   - Use one page header component (overline/title/description/actions) across Dashboard, Meal Plans, Exercise Plans, Progress, Settings, Log.
   - Standardize primary buttons (currently `rounded-full` on some pages, `rounded-lg` in settings, `rounded-xl` in onboarding), card radius/border (`rounded-2xl` vs `rounded-xl`), and color accents (orange/sky/rose for macros vs amber/primary in progress).
   - Standardize dark-mode surfaces and contrast; reduce one-off `text-[11px]` tracking styles into tokens/utilities.

8. **Feedback & resilience.**
   - Replace confirms with inline undo toast: "Meal deleted · Undo".
   - Add optimistic updates consistently (meal-plans currently waits + overlays; dashboard is optimistic).
   - Show saving/loading inline on all buttons; disable double-submits.
   - Improve error copy ("Couldn't reach the meal parser. Try again" vs raw server messages); map 429 with `retryAfter` countdown.

9. **Mobile polish.**
   - Verify touch drag on weekly grid (there is custom pointer handling), safe-area spacing for FAB, bottom padding on every page, 44px touch targets on settings compact 32px controls.
   - Make the weekly grid horizontally scrollable with clear drop targets on phone.

10. **Accessibility & motion.**
    - Audit focus rings/contrast on colored macro text, `aria-live` for save/toggle, reduced motion for `BlurFade`/NumberTicker, keyboard access to meal card menus/drag alternative ("Move to…" menu).
    - Replace icon-only buttons without tooltips; ensure dialogs trap focus and return focus.

11. **Performance.**
    - Trim `public/`, convert hero/mascot PNGs to webp, remove unused remote hosts, lazy-load recharts sections, avoid shipping `@tabler` + `lucide` both.
    - Consider prefetching dashboard on hover after login.

---

## 7. What to add (prioritized)

### P0 — finish + fix what is promised (fast, high trust)

| Idea | Why | Effort |
|---|---|---|
| Real notifications (or remove bell) | Removes fake recipe copy and broken expectations | S–M |
| Diet-aware LLM prompt + targets | Uses data onboarding already collects | S |
| Sex in onboarding + target preview | Accurate calories from day one | S |
| Weight/profile sync | Removes contradictory numbers | S |
| Exercise occurrence model | Correct streaks/adherence | M |
| Dashboard meal visual lazy-load | Consistent food imagery | S |
| Photo logging (upload → vision LLM) or remove button | Removes dead "coming soon" control | M–L |

### P1 — everyday usefulness

- **Favorites / saved meals** (one-tap re-log, edit once).
- **Search & calendar history** (find meals by name/date, re-log).
- **Meal planner as a plan**: AI "plan my week" from targets/diet/goals, planned items distinct from eaten, copy day/week, shopping list generated from planned ingredients.
- **Exercise logging depth:** per-set weight/reps, workout timer, rest day schedule, swap exercise, workout history.
- **Units:** kg/lb, cm/ft, kcal/kJ; timezone-aware day boundaries.
- **Reminders:** meal/weigh-in nudges (web push or email), weekly recap.
- **Custom foods & recipes:** create food with macros once, log servings; recipe builder that scales ingredients.
- **Barcode/photo scanning** (camera + Open Food Facts / vision model).
- **Weight entry management** (edit/delete log entries from chart).
- **Goal progress:** weight goal date/projection, target-date progress bar; milestone progress bars.
- **Hydration/water tracking** optional, and "quick add" snacks.

### P2 — differentiation

- **Plate/photo estimation** with confidence + editable ingredients.
- **Smart suggestions**: "you're 40 g protein short, add X"; "you haven't logged dinner"; adaptive calorie adjustments.
- **Weekly report** with trends, best/worst days, macro consistency, workout adherence.
- **Social/accountability**: share streak, partner/friend challenges, exportable summary image.
- **PWA / installable + offline queue** for logging; home-screen widgets.
- **Integrations:** Apple Health/Google Fit/Strava, calendar for workouts, grocery delivery export.
- **Coaching content:** short tips based on user patterns (the `TipBanner` component hints at this).
- **Subscription/account lifecycle:** delete account, data import, team/family profiles.

---

## 8. Polish checklist for a "very polished, good-looking app"

**Visual system**
- Define once: type scale (display/h1/h2/body/caption), spacing rhythm, radii (cards 2xl, controls lg/full), border opacity, shadows, semantic colors for slots/macros/status. Replace one-off `text-[10px]/[11px]` and arbitrary widths where possible.
- Pick one accent per meaning: primary for brand/energy, emerald success, amber warning, rose overage, sky/info. Ensure macro colors are consistent across Dashboard, Meal Plans, Progress, Settings, Landing (currently protein is primary/sky/orange depending on page).
- Unify icons to lucide-react; keep stroke width consistent.

**Layout & hierarchy**
- Consistent page frame: header (title + subtitle + primary action) → scrollable content; Dashboard currently starts directly with date nav and has no h1; other pages have mixed header styles.
- Equal card padding/radius, consistent section eyebrow labels, max-w per surface (Settings max-w-6xl, Exercise max-w-4xl, others vary).
- Check responsive breakpoints on Settings (380px sticky card, tiny controls), Progress (4 cards) and Meal Plans (weekly grid).

**Content & tone**
- Concise, friendly, specific copy; avoid raw server errors; consistent sentence case; explain assumptions ("Estimated — tap to edit").
- Empty states should offer the next action with a mascot/illustration and one clear CTA on every surface.
- Remove or finish "coming soon" affordances; never show fake data.

**Motion**
- Keep purposeful: page fade/slide on mount, staggered list items, slot tab spring, number tickers, skeleton shimmer. Respect `prefers-reduced-motion` everywhere. Avoid animating layout on drag and on large tables.

**Form & dialog craft**
- Inline validation before submit, disabled states, loading spinners inside buttons, success toast, unsaved-changes guard on close for composer/settings.
- Dialogs: focus trap, escape, clear close button, mobile bottom-sheet feel for composer on phones.
- Destructive actions: alert dialog + undo toast, never `window.confirm`.

**Accessibility**
- Keyboard reachable everything (meal card actions, week strip, drag alternative), visible focus, aria labels on icon buttons, aria-live for async status, contrast audit for muted text on dark backgrounds, 44px mobile targets.

**Performance & assets**
- Optimize public assets, remove unused files/deps, verify Lighthouse on landing, dashboard, meal-plans (mobile).

**Testing**
- Add UI/e2e coverage (Playwright) for: onboarding, log meal flow, edit/delete, weekly drag/duplicate, exercise plan create/toggle, weight log, settings save/export, offline/API failure states. Add visual regression snapshots for key screens (light/dark, mobile/desktop).

---

## 9. Suggested execution order

**Wave 1 — Hygiene (1–2 days):** delete dead code/assets/deps, trim `public/` and remote hosts, replace fake notifications, remove or gate "coming soon" buttons, unify duplicated helpers (streak, macros, ring), delete/hide orphan `/dashboard/log`.

**Wave 2 — Core correctness (3–5 days):** onboarding sex + diet-aware targets/LLM, weight/profile sync, exercise occurrence model, dashboard weekly data usage or payload cleanup, composer→dashboard visual lazy-load, consistent optimistic updates + toasts/undo.

**Wave 3 — Streamline & polish (5–7 days):** shared page header/design tokens, split Settings/Exercise modal, unify meal state hooks, real notifications, dialog/toast/accessibility pass, mobile pass, e2e + visual tests.

**Wave 4 — Add value (post-polish):** AI weekly meal planning (planned vs eaten + grocery list), favorites/search, photo/voice improvements, exercise history, reminders/weekly recap, units, weight entry editing, hydration.
