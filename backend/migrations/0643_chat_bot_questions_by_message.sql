-- no-transaction
-- A question to Tokuly Bot is a message or a note (0644): the message is no longer the key of the row.
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS chat_bot_replies_message ON chat_bot_replies (message_id);
