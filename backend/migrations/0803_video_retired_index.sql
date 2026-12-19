-- no-transaction
-- The sweep that deletes files replaced a while ago, and media events about them (0801).
CREATE INDEX CONCURRENTLY IF NOT EXISTS videos_retired_asset ON videos (retired_asset_id)
    WHERE retired_asset_id IS NOT NULL;
