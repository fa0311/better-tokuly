-- no-transaction
-- The index over 0614. Without the pending list (`fastupdate`), which every one of the lookups of a
-- search (one per conversation) would read from end to end.
CREATE INDEX CONCURRENTLY IF NOT EXISTS chat_messages_search ON chat_messages
    USING gin (chat_search_keys(conversation_id, text, true)) WITH (fastupdate = off)
    WHERE deleted_at IS NULL AND text <> '';
