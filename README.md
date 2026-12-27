# Thrive

AI meal logger and planner — describe what you ate in plain language, review a structured nutrition snapshot, plan ahead, and track daily/weekly progress. Exercise plans and data-backed progress insights are live.

## Features

- **Conversational meal logging** — text or browser voice input → structured preview card with ingredients, macros, assumptions, and 4–5 food-specific clarifying questions (with calorie deltas) → save. Planned meals (`completed: false`) stay separate from eaten totals until marked eaten.
- **AI context & targets** — meal parsing receives diet preferences, goals, activity level, and daily targets; targets use Mifflin-St Jeor with the latest weigh-in (fallback profile starting weight) and onboarded sex.
- **Daily timeline & weekly meal planner** — dated/timestamped `MealEntry` snapshots, grouped meal cards with lazy food imagery, duplicate/move/edit/toggle/delete actions, nutrition summary and weekly macros vs your targets. Eaten-only totals; planned kcal tracked separately.
- **Exercise plans** — weekly workout plans, starter templates, custom builder, per-date completion history (`ExerciseCompletion`), active-plan scheduling on the dashboard, weekly progress.
- **Progress & insights** — weight logging with trend chart, 30-day consistency/streak, workout adherence, and milestones.
- **Profile, settings, data export** — Clerk auth, onboarding, week start/theme preferences, JSON export (profile, targets, progress, meals incl. `reviewedAt`, exercise plans + per-date completions).
- **In-app notifications** — persisted notification feed (`/api/notifications`), unread badge, mark one/all read, triggers for welcome, 7-day streak, weigh-in milestones and completed plans; export includes read state.
- **Email & scheduled jobs** — Resend-powered welcome, weekly recap, evening meal reminder (names planned meals) and weekly weigh-in nudge; Settings toggles + synced timezone; hourly `/api/cron/hourly` (protected by `CRON_SECRET`) with per-user local-time windows and idempotent dedupe via `EmailLog`; triggered by `.github/workflows/hourly-cron.yml` on GitHub Actions (because Vercel Hobby blocks hourly crons). Export includes email preferences + send log metadata. Without `RESEND_API_KEY`/`EMAIL_FROM`, sends are skipped safely.

## Tech stack

- **Next.js 16** (App Router, Turbopack), **React 19**, TypeScript, Tailwind CSS 4.3.5, shadcn/Radix, Motion, Recharts, Lucide icons
- **Auth:** Clerk (`src/proxy.ts` middleware)
- **Database:** PostgreSQL (Neon) + Prisma ORM; generated client in `src/generated/prisma/` (commit after `prisma generate`)
- **AI:** official `openai` SDK configured for OpenCode inference API (`src/lib/llm.ts`)
- **Cache:** optional Upstash Redis with fail-fast circuit breaker (`src/lib/redis.ts`); app runs fine without it
- **Tests:** Jest + ts-jest

## Getting started

### Prerequisites
- Node.js 20+ (22+ recommended)
- npm
- PostgreSQL database (Neon)

### Setup

```bash
npm install
cp .env.local.example .env.local
# fill in DATABASE_URL, Clerk keys, and OPENCODE_API_KEY / OPENCODE_MODEL
# optional: RESEND_API_KEY, EMAIL_FROM, NEXT_PUBLIC_APP_URL, CRON_SECRET (see .env.local.example)
npx prisma generate
npm run dev
```

Open http://localhost:3000.

### Email & cron notes
- Emails use Resend (`RESEND_API_KEY`, `EMAIL_FROM`). If either is missing, sends are skipped with a log line and the app keeps working.
- `NEXT_PUBLIC_APP_URL` is used for links/images in email templates; set it to the deployed URL in production.
- Hourly jobs live at `/api/cron/hourly` and require `Authorization: Bearer $CRON_SECRET`.
- **Scheduling:** Vercel Hobby rejects crons more frequent than daily, so `.github/workflows/hourly-cron.yml` runs hourly on GitHub Actions and calls the production cron route. Add `CRON_SECRET` as a GitHub repository secret (same value as the Vercel env var); optionally set a repository variable `APP_URL` (defaults to `https://thrive.isamanverma.me`). On Vercel Pro you can switch to a `vercel.json` hourly cron instead.
- Local check: `curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/hourly` (jobs only fire when a user's local time falls in the job windows: Monday 08–11 recap, 19–23 meal reminder, Sunday 09–13 weigh-in nudge; time windows tolerate delayed scheduler runs and dedupe makes them idempotent).

### Database notes
- Apply additive SQL files in `prisma/sql/` as needed (e.g. `2026-12-26-exercise-plans.sql`) with `npx prisma db execute --file ... --schema prisma/schema.prisma`.
- Do not run destructive `prisma db push --accept-data-loss` or `migrate reset` without a backup and explicit approval.

### Verification

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

## Project docs
- `docs/refactor/` — refactor plan/contract/phase notes.
- `docs/superpowers/specs/` — feature specs.
- `.opencode/` (local only, gitignored) — repo-specific agents/commands/skills/plugins for OpenCode.
