-- no-transaction
-- One secret talk per pair (0606).
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS chat_conversations_secret_pair ON chat_conversations (user_lo, user_hi)
    WHERE kind = 3;
