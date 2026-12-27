-- no-transaction
-- The threads some people wrote in a community, without reading everybody else's: a reader's own number of threads is
-- everybody's less those (community `counts`). Anonymous ones count for everybody.
CREATE INDEX CONCURRENTLY community_threads_apart ON community_threads (community_id, author_id, channel_id)
    WHERE deleted_at IS NULL;
