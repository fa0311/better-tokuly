-- no-transaction
-- The people who let everyone see their footprints, for the ranking of all of them
-- (tokuly_social::reach::footprints_open_to_strangers_sql).
CREATE INDEX CONCURRENTLY IF NOT EXISTS users_footprints_visible_to ON users ((privacy->>'footprintsVisibleTo'));
