-- no-transaction
-- The accounts of a server in one order, to go through a page at a time (2649). Takes the place of
-- `federation_remote_actors_host` (2604), which 2650 drops.
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_remote_actors_by_host ON federation_remote_actors (host, uri);
