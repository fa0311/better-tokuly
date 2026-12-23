-- no-transaction
-- The uploads one takedown withholds (0411).
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_taken_down ON media_assets (taken_down_by) WHERE taken_down_by IS NOT NULL;
