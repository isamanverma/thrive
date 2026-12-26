-- Additive rollout for Phase 2: per-date exercise completions (2026-12-27).
-- Never drops or alters existing tables. Legacy
-- exercise_plan_items.completed/completedAt columns stay in place but are no
-- longer read/written by app code (kept for rollback safety).
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-27-exercise-completions.sql --schema prisma/schema.prisma

CREATE TABLE IF NOT EXISTS "exercise_completions" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "planItemId" TEXT NOT NULL,
  "date" TEXT NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "exercise_completions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "exercise_completions_planItemId_date_key"
  ON "exercise_completions"("planItemId", "date");

CREATE INDEX IF NOT EXISTS "exercise_completions_userId_date_idx"
  ON "exercise_completions"("userId", "date");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'exercise_completions_userId_fkey'
  ) THEN
    ALTER TABLE "exercise_completions"
      ADD CONSTRAINT "exercise_completions_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'exercise_completions_planItemId_fkey'
  ) THEN
    ALTER TABLE "exercise_completions"
      ADD CONSTRAINT "exercise_completions_planItemId_fkey"
      FOREIGN KEY ("planItemId") REFERENCES "exercise_plan_items"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- Backfill existing legacy completion flags as one completion row each.
-- completedAt date is UTC YYYY-MM-DD; falls back to current UTC date.
INSERT INTO "exercise_completions" ("id", "userId", "planItemId", "date", "completedAt")
SELECT
  gen_random_uuid()::text,
  p."userId",
  i."id",
  COALESCE(to_char(i."completedAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD'), to_char(CURRENT_TIMESTAMP AT TIME ZONE 'UTC', 'YYYY-MM-DD')),
  COALESCE(i."completedAt", CURRENT_TIMESTAMP)
FROM "exercise_plan_items" i
JOIN "exercise_plans" p ON p."id" = i."planId"
WHERE i."completed" = true
ON CONFLICT ("planItemId", "date") DO NOTHING;
