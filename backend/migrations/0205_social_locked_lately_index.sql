-- no-transaction
-- Accounts locked lately, which other domains may not have applied yet
-- (`tokuly_social::sight::maybe_miscounted`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS follow_settings_locked_at ON follow_settings (updated_at) WHERE locked;
