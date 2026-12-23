-- Joining a group by an invite (a link, its QR code), with a manager's
-- approval where the group asks for it.

-- People who join by an invite wait for a manager's approval, and whether
-- plain members may make invites.
ALTER TABLE chat_conversations
    ADD COLUMN join_approval boolean NOT NULL DEFAULT false,
    ADD COLUMN members_can_invite boolean NOT NULL DEFAULT false;

CREATE TABLE chat_invites (
    id              uuid PRIMARY KEY     DEFAULT uuidv7(),
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    code            text        NOT NULL UNIQUE,
    created_by      uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- 0 = unlimited.
    max_uses        integer     NOT NULL DEFAULT 0,
    -- People who joined by it and people who wait for approval with it.
    use_count       integer     NOT NULL DEFAULT 0 CHECK (use_count >= 0),
    expires_at      timestamptz,
    revoked_at      timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_invites_conversation ON chat_invites (conversation_id, id DESC);
CREATE INDEX chat_invites_creator ON chat_invites (created_by);

-- Who joined by which invite; coming back by the same one moves the time.
CREATE TABLE chat_invite_uses (
    invite_id uuid        NOT NULL REFERENCES chat_invites (id) ON DELETE CASCADE,
    user_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    joined_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (invite_id, user_id)
);

CREATE INDEX chat_invite_uses_user ON chat_invite_uses (user_id);

-- Someone who asked to join and waits for a manager; it holds one use of the
-- invite until it is answered or withdrawn. A declined request stays
-- (`declined_at`) without holding a use, so that asking again waits out a
-- cooldown and the requester cannot tell a decline from waiting.
CREATE TABLE chat_join_requests (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    invite_id       uuid        NOT NULL REFERENCES chat_invites (id) ON DELETE CASCADE,
    declined_at     timestamptz,
    -- A declined request they withdrew themselves: it reads as gone to them,
    -- as a waiting one does, and still counts for the cooldown.
    withdrawn_at    timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX chat_join_requests_user ON chat_join_requests (user_id);
CREATE INDEX chat_join_requests_invite ON chat_join_requests (invite_id);

-- Members a manager removed: no invite brings them back until a manager
-- allows it or adds them (which deletes the row).
CREATE TABLE chat_removed_members (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    user_id         uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    removed_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, user_id)
);

CREATE INDEX chat_removed_members_user ON chat_removed_members (user_id);
