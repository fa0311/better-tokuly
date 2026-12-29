-- What a hangout had and a group had not: an emoji, being asked before one is in, links for the friends of whoever made
-- them, and an owner who may close it for everybody. Off for every group there is.
ALTER TABLE chat_conversations
    ADD COLUMN emoji             text    NOT NULL DEFAULT '',
    ADD COLUMN asks_first        boolean NOT NULL DEFAULT false,
    ADD COLUMN links_for_friends boolean NOT NULL DEFAULT false,
    ADD COLUMN owner_can_close   boolean NOT NULL DEFAULT false,
    ADD CONSTRAINT chat_conversations_named_group_settings CHECK (
        kind = 2 OR (emoji = '' AND NOT asks_first AND NOT links_for_friends AND NOT owner_can_close)
    ) NOT VALID;
ALTER TABLE chat_conversations VALIDATE CONSTRAINT chat_conversations_named_group_settings;

-- Who was asked into a group by name and has not answered. Whoever accepts, declines or comes in another way has none.
CREATE TABLE chat_group_invitations (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- NULL once that account is gone.
    invited_by      uuid        REFERENCES users (id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX chat_group_invitations_user ON chat_group_invitations (user_id, created_at DESC);
CREATE INDEX chat_group_invitations_inviter ON chat_group_invitations (invited_by);
