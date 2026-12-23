-- no-transaction
-- The entry of a `Where`: the map's way from a place to what happened there.
CREATE INDEX CONCURRENTLY IF NOT EXISTS activities_where ON activities (where_id) WHERE where_id IS NOT NULL;
