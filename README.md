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
- **Email & cron** — planned for Phase 4 (Resend email, Vercel cron); documented here once shipped.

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
npx prisma generate
npm run dev
```

Open http://localhost:3000.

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
