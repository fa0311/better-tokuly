-- no-transaction
-- A job finds the open deliveries of its batch (2609).
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_deliveries_batch ON federation_deliveries (batch)
    WHERE status IN ('pending', 'retrying');
