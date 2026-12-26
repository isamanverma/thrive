-- Additive rollout for Phase 2: Calorie Receipt confirmation timestamp (2026-12-27).
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-27-meal-reviewed-at.sql --schema prisma/schema.prisma

ALTER TABLE "MealEntry"
  ADD COLUMN IF NOT EXISTS "reviewedAt" TIMESTAMP(3);
