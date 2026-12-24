-- no-transaction
-- Files of other servers that are gone, whose rows the janitor removes (0419).
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_remote_gone ON media_assets (id) WHERE owner_id IS NULL AND purged_at IS NOT NULL;
