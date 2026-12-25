-- no-transaction
-- The messages that name somebody other than by who wrote them: their mentions and the lines of the conversation. Asked
-- for where an anonymous group hides its members, to tell who may know a persona.
CREATE INDEX CONCURRENTLY IF NOT EXISTS chat_messages_naming ON chat_messages (conversation_id, seq)
    WHERE system IS NOT NULL OR mentions <> '[]'::jsonb;
