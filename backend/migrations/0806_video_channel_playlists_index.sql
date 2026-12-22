-- no-transaction
-- A channel page lists public playlists and, for followers and friends, those for followers (0804).
CREATE INDEX CONCURRENTLY IF NOT EXISTS playlists_channel_listed ON playlists (channel_id, updated_at DESC, id DESC)
    WHERE channel_id IS NOT NULL AND visibility IN (1, 6);
