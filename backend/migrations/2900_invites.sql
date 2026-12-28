-- Links that invite to a room, whatever the room is. The links of groups
-- (`chat_invites`, `chat_invite_uses`) and of communities
-- (`community_invites`) move here as they are: each keeps its ID, its code,
-- its uses, its limits and its end.
CREATE TABLE invites (
    id         uuid PRIMARY KEY     DEFAULT uuidv7(),
    -- `tokuly_invites::RoomKind`: 1 a group, 2 a community, 3 a hangout, 4 a
    -- space, 5 a study room. The room is another domain's, which deletes its
    -- links with it.
    room_kind  smallint    NOT NULL,
    room_id    uuid        NOT NULL,
    code       text        NOT NULL UNIQUE,
    created_by uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    note       text        NOT NULL DEFAULT '',
    -- 0 = unlimited.
    max_uses   integer     NOT NULL DEFAULT 0,
    -- People who came by it and, in a group that approves joiners, people who
    -- wait with it.
    use_count  integer     NOT NULL DEFAULT 0 CHECK (use_count >= 0),
    expires_at timestamptz,
    ended_at   timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX invites_room ON invites (room_kind, room_id, id DESC);
CREATE INDEX invites_creator ON invites (created_by);

-- Who came by which link; coming back by the same one moves the time. A
-- community tells nobody who came by which link, so none of its are here.
CREATE TABLE invite_uses (
    invite_id uuid        NOT NULL REFERENCES invites (id) ON DELETE CASCADE,
    user_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    joined_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (invite_id, user_id)
);

CREATE INDEX invite_uses_user ON invite_uses (user_id);

-- A test's database holds the domains it asks for, not always these two.
DO $$
BEGIN
    IF to_regclass('chat_invites') IS NOT NULL THEN
        INSERT INTO invites (id, room_kind, room_id, code, created_by, max_uses, use_count, expires_at, ended_at, created_at)
        SELECT id, 1, conversation_id, code, created_by, max_uses, use_count, expires_at, revoked_at, created_at
        FROM chat_invites;
        INSERT INTO invite_uses (invite_id, user_id, joined_at) SELECT invite_id, user_id, joined_at FROM chat_invite_uses;
        ALTER TABLE chat_join_requests
            DROP CONSTRAINT chat_join_requests_invite_id_fkey,
            ADD CONSTRAINT chat_join_requests_invite_id_fkey FOREIGN KEY (invite_id) REFERENCES invites (id) ON DELETE CASCADE;
        DROP TABLE chat_invite_uses, chat_invites;
    END IF;
    IF to_regclass('community_invites') IS NOT NULL THEN
        INSERT INTO invites (id, room_kind, room_id, code, created_by, note, max_uses, use_count, expires_at, ended_at, created_at)
        SELECT id, 2, community_id, code, created_by, note, max_uses, use_count, expires_at, revoked_at, created_at
        FROM community_invites;
        DROP TABLE community_invites;
    END IF;
END $$;
