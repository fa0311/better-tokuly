-- no-transaction
-- The replies of a note that a reader's own number differs by: those of the people apart from them, which the stored
-- number counts, and those that are not open to everybody, which it does not.
CREATE INDEX CONCURRENTLY IF NOT EXISTS notes_replies_apart ON notes (reply_to_id, listed, adults_only, author_id)
    WHERE reply_to_id IS NOT NULL;
