-- no-transaction
-- The quotes of a note that a reader's own number differs by, as 0726 for its replies.
CREATE INDEX CONCURRENTLY IF NOT EXISTS notes_quotes_apart ON notes (quote_of_id, listed, adults_only, author_id)
    WHERE quote_of_id IS NOT NULL;
