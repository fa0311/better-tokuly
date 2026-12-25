-- no-transaction
-- The answers being written, to end those whose worker is gone (0636).
CREATE INDEX CONCURRENTLY IF NOT EXISTS chat_bot_replies_writing ON chat_bot_replies (message_id)
    WHERE writing;
