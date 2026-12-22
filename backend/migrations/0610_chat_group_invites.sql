-- Joining a group by an invite (a link, its QR code), with a manager's
-- approval where the group asks for it.

-- People who join by an invite wait for a manager's approval.
ALTER TABLE chat_conversations ADD COLUMN join_approval boolean NOT NULL DEFAULT false;

CREATE TABLE chat_invites (
    id              uuid PRIMARY KEY     DEFAULT uuidv7(),
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    code            text        NOT NULL UNIQUE,
    created_by      uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- 0 = unlimited.
    max_uses        integer     NOT NULL DEFAULT 0,
    use_count       integer     NOT NULL DEFAULT 0,
    expires_at      timestamptz,
    revoked_at      timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_invites_conversation ON chat_invites (conversation_id, id DESC) WHERE revoked_at IS NULL;

-- Someone who asked to join and waits for a manager. A declined request
-- stays (`declined_at`), so that asking again waits out a cooldown and the
-- requester cannot tell a decline from waiting.
CREATE TABLE chat_join_requests (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    declined_at     timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX chat_join_requests_user ON chat_join_requests (user_id);

-- Members a manager removed: no invite brings them back, only being added
-- by a member does (which deletes the row).
CREATE TABLE chat_removed_members (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    removed_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX chat_removed_members_user ON chat_removed_members (user_id);
