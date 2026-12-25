-- An answer of Tokuly Bot is a message from its first words on and grows while the AI service writes it (#92).

-- 1 = being written, 2 = stopped, 3 = interrupted; NULL = whole, or no such answer (`chat/src/model.rs`, `answer`).
ALTER TABLE chat_messages ADD COLUMN answer_state smallint;
ALTER TABLE chat_messages ADD CONSTRAINT chat_messages_answer_state CHECK (answer_state BETWEEN 1 AND 3) NOT VALID;
ALTER TABLE chat_messages VALIDATE CONSTRAINT chat_messages_answer_state;

-- The text so far is kept here and not in the message, whose text is indexed for the search and would be indexed
-- again with every few words. It moves there when the answer ends.
ALTER TABLE chat_bot_replies
    ADD COLUMN writing    boolean     NOT NULL DEFAULT false,
    ADD COLUMN written    text        NOT NULL DEFAULT '',
    -- Grows with every change of `written`.
    ADD COLUMN revision   integer     NOT NULL DEFAULT 0,
    -- When the worker that writes it was last there.
    ADD COLUMN written_at timestamptz;

-- A view has the columns its table had when it was made.
CREATE OR REPLACE VIEW chat_live_messages AS
SELECT * FROM chat_messages WHERE expired_at IS NULL AND (expires_at IS NULL OR expires_at > now());
