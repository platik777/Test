-- Make user optional on appointments
ALTER TABLE "appointments"
ALTER COLUMN "user_id" DROP NOT NULL;

-- Add new appointment payload fields as nullable first
ALTER TABLE "appointments"
ADD COLUMN IF NOT EXISTS "client_name" TEXT,
ADD COLUMN IF NOT EXISTS "client_email" TEXT,
ADD COLUMN IF NOT EXISTS "client_phone" TEXT,
ADD COLUMN IF NOT EXISTS "specialist_name" TEXT,
ADD COLUMN IF NOT EXISTS "service_type" TEXT,
ADD COLUMN IF NOT EXISTS "problem_text" TEXT;

-- Backfill existing rows to allow NOT NULL constraints
UPDATE "appointments"
SET
  "client_name" = COALESCE("client_name", 'Не указано'),
  "client_phone" = COALESCE("client_phone", ''),
  "specialist_name" = COALESCE("specialist_name", 'Любой доступный специалист'),
  "service_type" = COALESCE("service_type", 'Индивидуальная консультация'),
  "problem_text" = COALESCE("problem_text", '')
WHERE
  "client_name" IS NULL
  OR "client_phone" IS NULL
  OR "specialist_name" IS NULL
  OR "service_type" IS NULL
  OR "problem_text" IS NULL;

-- Enforce required columns
ALTER TABLE "appointments"
ALTER COLUMN "client_name" SET NOT NULL,
ALTER COLUMN "client_phone" SET NOT NULL,
ALTER COLUMN "specialist_name" SET NOT NULL,
ALTER COLUMN "service_type" SET NOT NULL,
ALTER COLUMN "problem_text" SET NOT NULL;

-- Remove old unique/index and foreign keys tied to dropped tables
DROP INDEX IF EXISTS "appointments_specialist_id_scheduled_at_key";
ALTER TABLE "appointments" DROP CONSTRAINT IF EXISTS "appointments_specialist_id_fkey";
ALTER TABLE "appointments" DROP CONSTRAINT IF EXISTS "appointments_service_id_fkey";
ALTER TABLE "reviews" DROP CONSTRAINT IF EXISTS "reviews_specialist_id_fkey";

-- Drop old relation columns
ALTER TABLE "appointments" DROP COLUMN IF EXISTS "specialist_id";
ALTER TABLE "appointments" DROP COLUMN IF EXISTS "service_id";
ALTER TABLE "reviews" DROP COLUMN IF EXISTS "specialist_id";

-- New table for Contacts form submissions
CREATE TABLE IF NOT EXISTS "contact_requests" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "contact_requests_pkey" PRIMARY KEY ("id")
);

-- Drop obsolete tables
DROP TABLE IF EXISTS "services";
DROP TABLE IF EXISTS "specialists";
