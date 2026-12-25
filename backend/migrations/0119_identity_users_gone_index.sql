-- no-transaction
-- Accounts suspended or deleted lately, which other domains may not have applied yet
-- (`tokuly_social::sight::maybe_miscounted`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS users_gone_at ON users (GREATEST(banned_at, deleted_at))
    WHERE banned_at IS NOT NULL OR deleted_at IS NOT NULL;
