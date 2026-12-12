-- Column present in Prisma schema (ProMax/OneTap compare) but never migrated.
-- Compare save INSERT sets engine → Postgres "column engine does not exist" → 500 "Something went wrong."
ALTER TABLE "sensitivity_compares"
ADD COLUMN IF NOT EXISTS "engine" TEXT;

CREATE INDEX IF NOT EXISTS "sensitivity_compares_engine_fingers_role_idx"
  ON "sensitivity_compares"("engine", "fingers", "role");
