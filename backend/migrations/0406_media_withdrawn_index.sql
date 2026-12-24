-- no-transaction
-- Withdrawn assets (0404) that nothing keeps: the janitor deletes them at its next sweep.
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_withdrawn ON media_assets (withdrawn_at)
    WHERE withdrawn_at IS NOT NULL AND holder_count = 0 AND deleted_at IS NULL;
