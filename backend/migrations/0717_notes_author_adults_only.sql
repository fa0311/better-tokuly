-- no-transaction
-- An author's own notes for adults only: whoever may not see those of others is still told of these in the
-- count of a hashtag, with every completion while they type.
CREATE INDEX CONCURRENTLY IF NOT EXISTS notes_author_adults_only ON notes (author_id) WHERE adults_only AND listed;
