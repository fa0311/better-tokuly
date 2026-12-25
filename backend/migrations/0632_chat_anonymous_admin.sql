-- What the managers of an anonymous group can do in it (#1249): post as the group, slow it down, stop a member from
-- posting.

ALTER TABLE chat_conversations
    -- Seconds a member waits between two messages; 0 = none.
    ADD COLUMN slow_mode_seconds integer NOT NULL DEFAULT 0,
    ADD CONSTRAINT chat_conversations_slow_mode CHECK (slow_mode_seconds >= 0 AND (kind = 4 OR slow_mode_seconds = 0)) NOT VALID;
ALTER TABLE chat_conversations VALIDATE CONSTRAINT chat_conversations_slow_mode;

-- With the persona and not the membership: leaving and coming back lifts neither.
ALTER TABLE chat_personas
    ADD COLUMN silenced       boolean     NOT NULL DEFAULT false,
    -- When that ends by itself; NULL = when a manager lifts it.
    ADD COLUMN silenced_until timestamptz,
    -- Their last message while the group was slowed down.
    ADD COLUMN last_post_at   timestamptz;

-- Posted as the group itself: nobody but its sender and the moderators is told whose it is.
ALTER TABLE chat_messages ADD COLUMN as_group boolean NOT NULL DEFAULT false;

-- A view has the columns its table had when it was made.
CREATE OR REPLACE VIEW chat_live_messages AS
SELECT * FROM chat_messages WHERE expired_at IS NULL AND (expires_at IS NULL OR expires_at > now());
