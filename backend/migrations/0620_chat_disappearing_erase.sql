-- no-transaction
-- The expired messages whose rows still have to go (0618).
CREATE INDEX CONCURRENTLY IF NOT EXISTS chat_messages_expired ON chat_messages (expired_at)
    WHERE expired_at IS NOT NULL;
