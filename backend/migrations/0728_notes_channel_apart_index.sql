-- no-transaction
-- The notes of a channel that a reader's own number differs by, as 0726 for the replies of a note.
CREATE INDEX CONCURRENTLY IF NOT EXISTS notes_channel_apart ON notes (channel_id, listed, adults_only, author_id)
    WHERE channel_id IS NOT NULL AND channel_removed_at IS NULL;
