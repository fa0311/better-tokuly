-- no-transaction
-- One attempt to leave a drop is one drop.
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS geo_drops_client_key ON geo_drops (user_id, client_key) WHERE client_key <> '';
