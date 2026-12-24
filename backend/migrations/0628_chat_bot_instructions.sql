-- What the members of a conversation ask of Tokuly Bot there, whenever it answers (#92): one text per conversation,
-- which any of them changes. Kept while the bot is away from a group, and gone with the conversation.
CREATE TABLE chat_bot_instructions (
    conversation_id uuid        PRIMARY KEY REFERENCES chat_conversations (id) ON DELETE CASCADE,
    text            text        NOT NULL,
    -- Everyone who wrote the text as it stands: whoever changes it adds to what the others wrote. Empty again with an
    -- empty text. The bot is given the text only with the consent of all of them.
    author_ids      uuid[]      NOT NULL,
    -- One more with every change: a change made to another text than the one there is refused.
    revision        bigint      NOT NULL CHECK (revision > 0),
    updated_by      uuid,
    updated_at      timestamptz NOT NULL DEFAULT now(),
    CHECK ((text = '') = (cardinality(author_ids) = 0))
);

-- An account's erasure looks for what it wrote.
CREATE INDEX chat_bot_instructions_authors ON chat_bot_instructions USING gin (author_ids);
