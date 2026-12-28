-- Additive rollout: curated application/operational logs (2026-12-28).
-- Never drops or alters existing columns/tables.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-28-app-logs.sql --schema prisma/schema.prisma

CREATE TABLE IF NOT EXISTS "app_logs" (
  "id" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "event" TEXT NOT NULL,
  "scope" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "context" JSONB,
  "userId" TEXT,
  "route" TEXT,
  "method" TEXT,
  "statusCode" INTEGER,
  "durationMs" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "app_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "app_logs_createdAt_idx"
  ON "app_logs"("createdAt");

CREATE INDEX IF NOT EXISTS "app_logs_level_createdAt_idx"
  ON "app_logs"("level", "createdAt");

CREATE INDEX IF NOT EXISTS "app_logs_event_createdAt_idx"
  ON "app_logs"("event", "createdAt");

CREATE INDEX IF NOT EXISTS "app_logs_userId_createdAt_idx"
  ON "app_logs"("userId", "createdAt");

CREATE INDEX IF NOT EXISTS "app_logs_scope_createdAt_idx"
  ON "app_logs"("scope", "createdAt");
