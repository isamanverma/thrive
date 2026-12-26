# Thrive Refactor Plan — Spoonacular Recipe App → Conversational Meal Logger

This directory contains the executable refactor plan.

## Files

| File | Purpose |
|---|---|
| [`meal-entry-contract.md`](./meal-entry-contract.md) | Frozen data/API contract every phase implements |
| [`ui-reference.md`](./ui-reference.md) | Notes from product reference screenshots |
| [`phase-0-contract.md`](./phase-0-contract.md) | Decisions, branch setup, backups |
| [`phase-1-backend.md`](./phase-1-backend.md) | Additive `MealEntry` schema + `/api/meals` API |
| [`phase-2-composer.md`](./phase-2-composer.md) | LLM parse endpoint + conversational composer UI |
| [`phase-3-ui-pivot.md`](./phase-3-ui-pivot.md) | Rewire dashboard, meal grids, summary to `MealEntry` |
| [`phase-4-decommission.md`](./phase-4-decommission.md) | Delete Spoonacular stack, prune schema, final QA |
| [`phase-5-hardening.md`](./phase-5-hardening.md) | Close audit follow-ups + integrate exercise plans into dashboard |
| [`phase-6-progress.md`](./phase-6-progress.md) | Data-backed progress tracker (weight logging + insights) |

## Execution order

Phases 0–6 are complete. Each phase ends with a green build.

```
Phase 0 (decisions + contract)
  └─ Phase 1 (additive backend)
       └─ Phase 2 (composer + LLM)
            └─ Phase 3 (UI rewire)
                 └─ Phase 4 (deletions + cleanup; legacy DB tables dropped 2026-12-26)
                      └─ Phase 5 (hardening + dashboard exercise integration)
                           └─ Phase 6 (data-backed progress tracker + weight logging)
```

Phase 2's UI work can begin against the contract while Phase 1 is in progress, but cannot be verified until Phase 1 is merged. Phase 3 needs Phases 1 and 2 merged. Phase 4 needs Phase 3 merged. Phase 5 is the post-refactor hardening/polish stage (audit follow-ups + dashboard exercise integration). Phase 6 replaces seeded demo data on `/dashboard/progress-tracker` with real weight, nutrition, consistency, workout, and milestone data.

## Phase completion gate (run after every phase)

```bash
npx prisma generate      # phases 1 and 4 only
npx tsc --noEmit
npm run lint
npm test
npm run build
```

All four must pass before starting the next phase.

## Single-owner files (do not edit outside its phase)

| File / area | Owner |
|---|---|
| `docs/refactor/**` | Phase 0 |
| `prisma/schema.prisma` (Phase 4 prune applies on top of Phase 1 additions) | Phase 1, then Phase 4 |
| `src/generated/prisma/**` | Phase 1, then Phase 4 (regenerate + commit) |
| `src/app/api/meals/route.ts`, `src/app/api/meals/[id]/route.ts` | Phase 1 |
| `src/lib/mealsClient.ts`, `src/lib/mealEntry.ts`, `src/lib/nutritionTargets.ts`, `src/lib/mealDate.ts` | Phase 1 |
| `tests/meals.test.ts`, `tests/mocks/prisma.ts` | Phase 1 |
| `package.json`, lockfile | Phase 2 (`openai` dependency) |
| `.env.local.example` | Phase 2 |
| `src/app/api/meals/parse/route.ts`, `src/lib/llm.ts`, `src/lib/parseRateLimit.ts` | Phase 2 |
| `src/components/meals/**`, `src/app/dashboard/log/page.tsx`, `tests/parseRoute.test.ts` | Phase 2 |
| `src/app/api/dashboard/overview/route.ts`, `src/hooks/useDashboardData.ts` | Phase 3 |
| `src/components/dashboard/MealCard.tsx`, `DailyProgressPanel.tsx` | Phase 3 |
| `src/app/dashboard/page.tsx`, `src/app/dashboard/meal-plans/page.tsx` | Phase 3 |
| `src/components/dashboard/meal-plans/**` (edits; `MealDrawer.tsx` is left for Phase 4 deletion) | Phase 3 |
| All deletions + `src/lib/api.ts`, `src/proxy.ts`, `next.config.ts`, `src/components/app-sidebar.tsx`, `src/app/breadcrumb-wrapper.tsx`, `tests/jest.setup.ts`, `README.md` | Phase 4 |

## Final product QA (after Phase 6)

1. Open `/dashboard` → today's timeline shows remaining calories/macros and a prominent **+ Log meal** button.
2. Tap **+** → composer opens.
3. Type or dictate *"same oat bowl, 1 banana instead of half"* → preview card appears.
4. Answer at most 1–2 clarifying questions; preview updates ingredients, macros, editable assumptions.
5. Tap **Add** → entry appears on today's timeline and weekly grid with timestamp; totals animate.
6. Weekly view and weekly chart show updated totals; streak reflects completed days.
7. Open `/dashboard/progress-tracker` → real weight/consistency/nutrition/workout/milestones render; log a weight entry and confirm the trend chart/insights update.
8. Open `/dashboard/exercise-plans` → create/seed/activate a plan, toggle items, and confirm the dashboard exercise rail reflects completion.
