-- no-transaction
-- What the hourly pass looks for among everything that was sent.
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_deliveries_owed ON federation_deliveries (inbox, id) WHERE status = 'owed';
