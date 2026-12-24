-- no-transaction
-- The check-ins of a visit: a place card's read, and what deleting a visit looks up.
CREATE INDEX CONCURRENTLY IF NOT EXISTS geo_wheres_visit ON geo_wheres (visit_id) WHERE visit_id IS NOT NULL;
