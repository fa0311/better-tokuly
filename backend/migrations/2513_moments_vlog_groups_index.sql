-- no-transaction
-- A group's vlogs, newest first.
CREATE INDEX CONCURRENTLY IF NOT EXISTS moment_vlogs_group ON moment_vlogs (conversation_id, posted_at DESC, id DESC)
    WHERE conversation_id IS NOT NULL AND deleted_at IS NULL;
