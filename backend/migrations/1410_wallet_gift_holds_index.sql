-- no-transaction
-- What was paid from a held gift.
CREATE INDEX CONCURRENTLY IF NOT EXISTS wallet_entries_hold ON wallet_entries (hold_id) WHERE hold_id IS NOT NULL;
