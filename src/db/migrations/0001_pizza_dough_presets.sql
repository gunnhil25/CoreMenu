ALTER TABLE "household_settings" ADD COLUMN IF NOT EXISTS "pizza_presets" jsonb DEFAULT '[]'::jsonb NOT NULL;
