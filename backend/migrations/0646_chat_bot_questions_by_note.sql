-- no-transaction
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS chat_bot_replies_note ON chat_bot_replies (note_id, note_version)
    WHERE note_id IS NOT NULL;
