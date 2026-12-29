-- Additive rollout: link plan items to the local exercise catalog (2026-12-29).
-- Nullable text id (4-digit dataset id, e.g. "0025"); custom items stay null.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-29-exercise-library.sql --schema prisma/schema.prisma

ALTER TABLE "exercise_plan_items"
  ADD COLUMN IF NOT EXISTS "exerciseId" TEXT;
