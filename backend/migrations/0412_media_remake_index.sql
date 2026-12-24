-- no-transaction
-- Videos to be made again (0411), the first to be asked for first.
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_to_remake ON media_assets (remake_since)
    WHERE remake_since IS NOT NULL AND status = 3 AND deleted_at IS NULL;
