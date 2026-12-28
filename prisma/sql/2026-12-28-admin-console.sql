-- Additive rollout: read-only admin console (2026-12-28).
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-28-admin-console.sql --schema prisma/schema.prisma
--
-- Admin access is a DB role on "User":
--   SELECT "email", "role" FROM "User" WHERE "role" = 'admin';
-- Grant manually (replace the email):
--   UPDATE "User" SET "role" = 'admin' WHERE lower("email") = lower('you@example.com');

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "role" TEXT NOT NULL DEFAULT 'user';

-- Indexes for admin list filters, activity lookups and analytics buckets.
CREATE INDEX IF NOT EXISTS "User_createdAt_idx"
  ON "User"("createdAt");

CREATE INDEX IF NOT EXISTS "exercise_completions_date_idx"
  ON "exercise_completions"("date");

CREATE INDEX IF NOT EXISTS "MealEntry_date_idx"
  ON "MealEntry"("date");

CREATE INDEX IF NOT EXISTS "MealEntry_createdAt_idx"
  ON "MealEntry"("createdAt");

CREATE INDEX IF NOT EXISTS "Progress_userId_date_idx"
  ON "Progress"("userId", "date");

CREATE INDEX IF NOT EXISTS "Progress_date_idx"
  ON "Progress"("date");

CREATE INDEX IF NOT EXISTS "notifications_createdAt_idx"
  ON "notifications"("createdAt");

CREATE INDEX IF NOT EXISTS "email_logs_sentAt_idx"
  ON "email_logs"("sentAt");

CREATE INDEX IF NOT EXISTS "email_logs_type_sentAt_idx"
  ON "email_logs"("type", "sentAt");

