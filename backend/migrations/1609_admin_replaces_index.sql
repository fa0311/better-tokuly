-- no-transaction
-- What took the place of a decision (1608).
CREATE INDEX CONCURRENTLY IF NOT EXISTS moderation_actions_replaces ON moderation_actions (replaces) WHERE replaces IS NOT NULL;
