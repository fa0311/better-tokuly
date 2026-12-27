-- no-transaction
-- What the hourly pass looks for: a handful of rows, or those of the servers that are suspended.
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_known_to_missed
    ON federation_known_to (inbox, missed_since) INCLUDE (user_id) WHERE missed_since IS NOT NULL;
