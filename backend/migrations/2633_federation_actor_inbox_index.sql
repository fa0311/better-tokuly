-- no-transaction
-- The account an inbox belongs to says which inbox it shares (`federation_known_to`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_remote_actors_inbox
    ON federation_remote_actors (inbox) INCLUDE (shared_inbox);
