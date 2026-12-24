-- no-transaction
-- The messages whose time is over or will be, by that time (0618).
CREATE INDEX CONCURRENTLY IF NOT EXISTS chat_messages_expiring ON chat_messages (expires_at)
    WHERE expires_at IS NOT NULL AND expired_at IS NULL;
