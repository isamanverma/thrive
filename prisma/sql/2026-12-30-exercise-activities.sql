-- Additive rollout: user-logged exercise activities (replacement or extra) 2026-12-30.
-- Images are stored as base64 data URLs in visualDataUrl so the lookup pipeline
-- does not need to run again for the same log.
-- Apply with:
--   npx prisma db execute --file prisma/sql/2026-12-30-exercise-activities.sql --schema prisma/schema.prisma

CREATE TABLE IF NOT EXISTS "exercise_activity_logs" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "durationMinutes" INTEGER NOT NULL,
  "intensity" TEXT,
  "replacesPlan" BOOLEAN NOT NULL DEFAULT false,
  "visualDataUrl" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "exercise_activity_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "exercise_activity_logs_userId_date_idx"
  ON "exercise_activity_logs"("userId", "date");

CREATE INDEX IF NOT EXISTS "exercise_activity_logs_date_idx"
  ON "exercise_activity_logs"("date");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'exercise_activity_logs_userId_fkey'
  ) THEN
    ALTER TABLE "exercise_activity_logs"
      ADD CONSTRAINT "exercise_activity_logs_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
