-- The voice room of a group chat (たまり場), kept under the group's ID. Who is in the group, who owns it and how it is
-- called is the chat domain's and is asked there. A group's room gets its row when it is first of use.
CREATE TABLE group_rooms (
    id                uuid PRIMARY KEY,
    -- People inside right now; kept with group_room_presence.
    inside_count      integer     NOT NULL DEFAULT 0,
    last_active_at    timestamptz,
    -- When members were last told that somebody is inside (throttle).
    last_announced_at timestamptz,
    -- A moderator closed the room: nobody enters until that is reversed.
    taken_down_at     timestamptz,
    -- The group is gone. The room stays on record for a while, with what it was called and whose it was, so that the
    -- people who were in it can still report it.
    ended_at          timestamptz,
    name              text,
    emoji             text,
    owner_id          uuid REFERENCES users (id) ON DELETE CASCADE,
    created_at        timestamptz NOT NULL DEFAULT now(),
    CHECK ((ended_at IS NULL) = (name IS NULL) AND (ended_at IS NULL) = (emoji IS NULL)
           AND (ended_at IS NULL) = (owner_id IS NULL)),
    CHECK (ended_at IS NULL OR inside_count = 0)
);

CREATE INDEX group_rooms_ended ON group_rooms (ended_at) WHERE ended_at IS NOT NULL;
CREATE INDEX group_rooms_owner ON group_rooms (owner_id) WHERE owner_id IS NOT NULL;
-- Rooms with somebody inside or in use a moment ago, for the reconciliation with LiveKit.
CREATE INDEX group_rooms_open ON group_rooms (id) WHERE inside_count > 0;
CREATE INDEX group_rooms_active ON group_rooms (last_active_at);

-- Who is inside right now. Rows go when people leave.
CREATE TABLE group_room_presence (
    group_id      uuid        NOT NULL REFERENCES group_rooms (id) ON DELETE CASCADE,
    user_id       uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    joined_at     timestamptz NOT NULL DEFAULT now(),
    -- Reconciliation with LiveKit, as in space_participants.
    seen_at       timestamptz,
    missing_since timestamptz,
    PRIMARY KEY (group_id, user_id)
);

CREATE INDEX group_room_presence_user ON group_room_presence (user_id);

-- Members who silenced "someone is inside", also of a room that has no row yet.
CREATE TABLE group_room_mutes (
    group_id    uuid NOT NULL,
    user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- NULL: until they turn it on again.
    muted_until timestamptz,
    PRIMARY KEY (group_id, user_id)
);

CREATE INDEX group_room_mutes_user ON group_room_mutes (user_id);

-- Who was in the group or asked into it and is not any more. The row stays for a while so that they can still report
-- the room.
CREATE TABLE group_room_people (
    group_id uuid        NOT NULL REFERENCES group_rooms (id) ON DELETE CASCADE,
    user_id  uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    left_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (group_id, user_id)
);

CREATE INDEX group_room_people_user ON group_room_people (user_id);
CREATE INDEX group_room_people_left ON group_room_people (left_at);
