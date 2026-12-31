-- Additive rollout: per-account accessibility preferences.
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-31-accessibility-preferences.sql --schema prisma/schema.prisma

ALTER TABLE "UserPreference"
  ADD COLUMN IF NOT EXISTS "textSize" TEXT NOT NULL DEFAULT 'default',
  ADD COLUMN IF NOT EXISTS "highContrast" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "reduceMotion" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "underlineLinks" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "strongFocus" BOOLEAN NOT NULL DEFAULT false;
