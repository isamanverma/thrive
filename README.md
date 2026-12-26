# Thrive

AI meal logger and planner — describe what you ate in plain language, review a structured nutrition snapshot, and track daily/weekly progress. Exercise planning is being added.

## Features

- **Conversational meal logging** — text or browser voice input → structured preview card with ingredients, macros, assumptions, and 4–5 food-specific clarifying questions (with calorie deltas) → save.
- **Daily timeline & weekly meal planner** — dated/timestamped `MealEntry` snapshots, grouped meal cards with artwork, duplicate/move/edit/toggle/delete actions, nutrition summary and weekly macros vs your targets.
- **Progress & insights** — calorie/macro targets derived from your profile (Mifflin-St Jeor + activity + goal), weight logging with trend chart, 30-day consistency/streak, workout adherence, and milestones.
- **Exercise plans (WIP)** — weekly workout plans, templates, item completion, seeded starter plans.
- **Profile, settings, data export** — Clerk auth, preferences (week start/day count/theme), JSON data export.

## Tech stack

- **Next.js 16** (App Router, Turbopack), **React 19**, TypeScript, Tailwind CSS 4.3.5, shadcn/Radix, Framer Motion, Recharts, Lucide icons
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
