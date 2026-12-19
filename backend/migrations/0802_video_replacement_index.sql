-- no-transaction
-- An upload replaces at most one video, and its media events find that video (0801).
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS videos_replacement_asset ON videos (replacement_asset_id)
    WHERE replacement_asset_id IS NOT NULL;
