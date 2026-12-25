-- What Tokuly Bot may remember about a person (#92): short notes in their own words, kept only while they let it
-- (`chat_bot_tool_consents`, BOT_TOOL_MEMORY) and used for nobody but them.
CREATE TABLE chat_bot_memories (
    id                uuid        PRIMARY KEY DEFAULT uuidv7(),
    user_id           uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- Sealed with the server's keys (`assist/memory.rs`).
    text_sealed       bytea       NOT NULL,
    -- The bot took it from this message of theirs, word for word: it goes when the message does. NULL: they wrote it in
    -- the settings, or changed it since.
    source_message_id uuid        REFERENCES chat_messages (id) ON DELETE CASCADE,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_bot_memories_user ON chat_bot_memories (user_id, id);
CREATE INDEX chat_bot_memories_source ON chat_bot_memories (source_message_id) WHERE source_message_id IS NOT NULL;

-- The oldest notes that made room for new ones since the person last deleted one: the list says so.
ALTER TABLE chat_ai_user_settings ADD COLUMN bot_memories_dropped integer NOT NULL DEFAULT 0;

-- What the bot did to its memory while it answered this message; told to whoever asked.
ALTER TABLE chat_bot_replies
    ADD COLUMN remembered boolean NOT NULL DEFAULT false,
    ADD COLUMN forgot     boolean NOT NULL DEFAULT false;
