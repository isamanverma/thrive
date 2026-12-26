-- Additive rollout for Phase 4: email preferences + send dedupe log (2026-12-27).
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-27-email-cron.sql --schema prisma/schema.prisma

ALTER TABLE "UserPreference"
  ADD COLUMN IF NOT EXISTS "timezone" TEXT NOT NULL DEFAULT 'UTC';

ALTER TABLE "UserPreference"
  ADD COLUMN IF NOT EXISTS "emailRecap" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "UserPreference"
  ADD COLUMN IF NOT EXISTS "emailReminders" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS "email_logs" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "dedupeKey" TEXT NOT NULL,
  "providerId" TEXT,
  "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "email_logs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "email_logs_userId_type_dedupeKey_key"
  ON "email_logs"("userId", "type", "dedupeKey");

CREATE INDEX IF NOT EXISTS "email_logs_userId_sentAt_idx"
  ON "email_logs"("userId", "sentAt");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'email_logs_userId_fkey'
  ) THEN
    ALTER TABLE "email_logs"
      ADD CONSTRAINT "email_logs_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
