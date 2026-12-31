ALTER TABLE "users"
ADD COLUMN IF NOT EXISTS "preferred_language" text NOT NULL DEFAULT 'en';
