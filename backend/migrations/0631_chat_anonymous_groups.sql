-- Anonymous groups (#1249): a kind of group whose members are personas to each other.

ALTER TABLE chat_conversations DROP CONSTRAINT chat_conversations_kind_check;
ALTER TABLE chat_conversations
    -- tokuly.chat.v1.ConversationKind: 4 = an anonymous group.
    ADD CONSTRAINT chat_conversations_kind_check CHECK (
        (kind IN (1, 3) AND user_lo IS NOT NULL AND user_hi IS NOT NULL AND user_lo < user_hi)
        OR (kind IN (2, 4) AND user_lo IS NULL AND user_hi IS NULL)
    ) NOT VALID,
    -- Nobody but the owner and admins posts.
    ADD COLUMN only_managers_post boolean NOT NULL DEFAULT false,
    -- Members see how many they are, not who.
    ADD COLUMN members_hidden     boolean NOT NULL DEFAULT false,
    ADD CONSTRAINT chat_conversations_anonymous_settings CHECK (kind = 4 OR NOT (only_managers_post OR members_hidden)) NOT VALID;
ALTER TABLE chat_conversations
    VALIDATE CONSTRAINT chat_conversations_kind_check,
    VALIDATE CONSTRAINT chat_conversations_anonymous_settings;

-- Who somebody is in one anonymous group. Made when they join or ask to, and
-- kept when they leave: what they said still shows it, they are the same one
-- when they come back, and nobody else takes the name.
CREATE TABLE chat_personas (
    -- Told to the other members in place of the account's ID. Random: an ID
    -- that carries its time would sit next to other things the account did.
    id              uuid PRIMARY KEY     DEFAULT gen_random_uuid(),
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- Empty once the account is erased.
    name            text        NOT NULL,
    -- The name as names are compared (NFKC, lower case); the row's ID once erased.
    name_key        text        NOT NULL,
    emoji           text        NOT NULL,
    color           smallint    NOT NULL CHECK (color BETWEEN 0 AND 11),
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (conversation_id, user_id),
    UNIQUE (conversation_id, name_key)
);

CREATE INDEX chat_personas_user ON chat_personas (user_id);

-- What someone wrote when they asked to join an anonymous group; erased with
-- the answer.
ALTER TABLE chat_join_requests ADD COLUMN message text NOT NULL DEFAULT '';
