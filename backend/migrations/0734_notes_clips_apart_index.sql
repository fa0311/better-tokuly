-- no-transaction
-- The clips a note is in that a reader's own number differs by: those of the people apart from them, which the stored
-- number counts, and their own private ones, which it does not. Stands in for the index on `note_id` alone (0736).
CREATE INDEX CONCURRENTLY IF NOT EXISTS note_clip_items_apart ON note_clip_items (note_id, owner_id, open);
