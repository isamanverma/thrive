-- Additive rollout for the Exercise Plans feature (2026-12-26).
-- Uses new table names (exercise_plans / exercise_plan_items) to avoid the
-- pre-existing legacy "ExercisePlanItem" table in the live database.
-- Never drops or alters existing tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-26-exercise-plans.sql --schema prisma/schema.prisma

CREATE TABLE IF NOT EXISTS "exercise_plans" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "focus" TEXT NOT NULL,
  "difficulty" TEXT NOT NULL,
  "durationMinutes" INTEGER NOT NULL,
  "frequencyPerWeek" INTEGER NOT NULL,
  "description" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "exercise_plans_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "exercise_plan_items" (
  "id" TEXT NOT NULL,
  "planId" TEXT NOT NULL,
  "dayOfWeek" INTEGER NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'strength',
  "muscleGroup" TEXT,
  "sets" INTEGER,
  "reps" INTEGER,
  "durationMinutes" INTEGER,
  "calories" INTEGER,
  "notes" TEXT,
  "completed" BOOLEAN NOT NULL DEFAULT false,
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "exercise_plan_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "exercise_plans_userId_idx"
  ON "exercise_plans"("userId");

CREATE INDEX IF NOT EXISTS "exercise_plans_userId_focus_idx"
  ON "exercise_plans"("userId", "focus");

CREATE INDEX IF NOT EXISTS "exercise_plan_items_planId_idx"
  ON "exercise_plan_items"("planId");

CREATE INDEX IF NOT EXISTS "exercise_plan_items_planId_dayOfWeek_order_idx"
  ON "exercise_plan_items"("planId", "dayOfWeek", "order");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'exercise_plans_userId_fkey'
  ) THEN
    ALTER TABLE "exercise_plans"
      ADD CONSTRAINT "exercise_plans_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'exercise_plan_items_planId_fkey'
  ) THEN
    ALTER TABLE "exercise_plan_items"
      ADD CONSTRAINT "exercise_plan_items_planId_fkey"
      FOREIGN KEY ("planId") REFERENCES "exercise_plans"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
