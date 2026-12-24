-- What was unsent in a secret talk, numbered in the order it happened. A device keeps what it decrypted, so it has
-- to learn of every unsending, also of a message it read long before: it asks for the numbers after the last one it
-- knows. Rules: docs/domains/chat.md#secret-talk.
CREATE TABLE chat_mls_unsent (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    -- 1, 2, 3 … per talk, given out under the conversation's row lock.
    number          bigint      NOT NULL,
    message_id      uuid        NOT NULL,
    PRIMARY KEY (conversation_id, number)
);

-- Messages unsent before this table.
INSERT INTO chat_mls_unsent (conversation_id, number, message_id)
SELECT x.conversation_id, row_number() OVER (PARTITION BY x.conversation_id ORDER BY x.deleted_at, x.seq), x.id
FROM chat_conversations c
JOIN chat_messages x ON x.conversation_id = c.id
WHERE c.kind = 3 AND x.kind = 9 AND x.deleted_at IS NOT NULL;
