-- no-transaction
-- The account of a server that was read last says whether its accounts share an inbox now (`federation_known_to`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_remote_actors_read_last
    ON federation_remote_actors (host, fetched_at DESC, uri) INCLUDE (shared_inbox);
