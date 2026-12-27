-- no-transaction
-- As 2314, for the replies of a thread.
CREATE INDEX CONCURRENTLY community_replies_apart ON community_replies (thread_id, author_id)
    WHERE deleted_at IS NULL AND NOT anonymous;
