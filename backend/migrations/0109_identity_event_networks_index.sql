-- no-transaction
-- The other accounts that signed in from a network (0107).
CREATE INDEX CONCURRENTLY IF NOT EXISTS security_events_network ON security_events (network, created_at)
    WHERE network IS NOT NULL;
