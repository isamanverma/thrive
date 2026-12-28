-- Additive rollout: choose which meal sections appear on the meal plan board.
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-28-meal-slots.sql --schema prisma/schema.prisma

ALTER TABLE "UserPreference"
  ADD COLUMN IF NOT EXISTS "mealSlots" TEXT NOT NULL DEFAULT 'breakfast,lunch,snack,dinner';
