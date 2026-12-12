-- Admin kill-switch: welcome email on first signup / rejoin
ALTER TABLE "app_config"
ADD COLUMN IF NOT EXISTS "welcome_mail_enabled" BOOLEAN NOT NULL DEFAULT true;
