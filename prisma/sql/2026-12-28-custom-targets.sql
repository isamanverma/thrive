-- Additive rollout: optional custom daily macro goals (NULL = computed from profile).
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-28-custom-targets.sql --schema prisma/schema.prisma

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "targetCalories" INTEGER;

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "targetProtein" INTEGER;

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "targetCarbs" INTEGER;

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "targetFat" INTEGER;
