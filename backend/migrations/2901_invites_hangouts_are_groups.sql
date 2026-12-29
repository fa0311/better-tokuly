-- Every hangout becomes a group chat with its voice room, under the same ID (#3201): one lasting set of friends, kept
-- once. It is here because it moves the rows of three domains, links last: chat (0651), spaces (2202), invites (2900).
--
--   hangouts, open        chat_conversations and group_rooms
--   hangouts, closed      group_rooms, as a record; no group
--   hangout_members  1    chat_group_invitations           asked, not in
--                    2    chat_members                     and nobody else
--                    3    group_room_people                left, declined, removed: for reports
--                         chat_removed_members             of them, those the owner removed
--   hangout_presence      group_room_presence              whoever is inside stays connected
--   invites, kind 3       invites, kind 1                  the same link, uses and limits; those of a closed
--                                                          hangout, all ended, go as a closed group's do
--
-- A test's database holds the domains it asks for, not always these three.
DO $$
BEGIN
    IF to_regclass('hangouts') IS NULL THEN
        RETURN;
    END IF;

    INSERT INTO group_rooms (id, inside_count, last_active_at, last_announced_at, ended_at, name, emoji, owner_id, created_at)
    SELECT h.id, CASE WHEN h.deleted_at IS NULL THEN (SELECT count(*) FROM hangout_presence p WHERE p.hangout_id = h.id) ELSE 0 END,
           h.last_active_at, h.last_announced_at, h.deleted_at,
           CASE WHEN h.deleted_at IS NOT NULL THEN h.name END,
           CASE WHEN h.deleted_at IS NOT NULL THEN h.emoji END,
           CASE WHEN h.deleted_at IS NOT NULL THEN h.owner_id END,
           h.created_at
    FROM hangouts h;

    INSERT INTO group_room_presence (group_id, user_id, joined_at, seen_at, missing_since)
    SELECT p.hangout_id, p.user_id, p.joined_at, p.seen_at, p.missing_since
    FROM hangout_presence p JOIN hangouts h ON h.id = p.hangout_id AND h.deleted_at IS NULL;

    INSERT INTO group_room_people (group_id, user_id, left_at)
    SELECT m.hangout_id, m.user_id, COALESCE(m.left_at, h.deleted_at, now())
    FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id
    WHERE m.state = 3 OR h.deleted_at IS NOT NULL;

    INSERT INTO group_room_mutes (group_id, user_id)
    SELECT m.hangout_id, m.user_id FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id AND h.deleted_at IS NULL
    WHERE m.state = 2 AND m.muted;

    IF to_regclass('chat_conversations') IS NOT NULL THEN
        -- A group that is muted starts with its room muted, for as long.
        INSERT INTO group_room_mutes (group_id, user_id, muted_until)
        SELECT m.conversation_id, m.user_id, m.muted_until
        FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id AND c.kind = 2
        WHERE m.muted AND (m.muted_until IS NULL OR m.muted_until > now())
        ON CONFLICT DO NOTHING;

        INSERT INTO chat_conversations (id, kind, name, emoji, created_by, member_count, last_activity_at, created_at,
                                        members_can_invite, asks_first, links_for_friends, owner_can_close)
        SELECT h.id, 2, h.name, h.emoji, h.owner_id,
               (SELECT count(*) FROM hangout_members m WHERE m.hangout_id = h.id AND m.state = 2),
               COALESCE(h.last_active_at, h.created_at), h.created_at, h.members_can_invite, true, true, true
        FROM hangouts h WHERE h.deleted_at IS NULL;

        INSERT INTO chat_members (conversation_id, user_id, role, added_by, joined_at, muted)
        SELECT m.hangout_id, m.user_id, CASE WHEN m.user_id = h.owner_id THEN 3 ELSE 1 END, m.invited_by,
               COALESCE(m.joined_at, m.created_at), m.muted
        FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id AND h.deleted_at IS NULL
        WHERE m.state = 2;

        INSERT INTO chat_group_invitations (conversation_id, user_id, invited_by, created_at)
        SELECT m.hangout_id, m.user_id, u.id, m.created_at
        FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id AND h.deleted_at IS NULL
        LEFT JOIN users u ON u.id = m.invited_by
        WHERE m.state = 1;

        INSERT INTO chat_removed_members (conversation_id, user_id, removed_at)
        SELECT m.hangout_id, m.user_id, m.removed_at
        FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id AND h.deleted_at IS NULL
        WHERE m.state = 3 AND m.removed_at IS NOT NULL;

        -- An account that was erased while the server was being updated: the chat domain has heard of it already, before
        -- these were its groups. It hears of it once more and hands them on.
        INSERT INTO outbox (topic, key, data)
        SELECT DISTINCT 'identity.user.deleted', m.user_id, jsonb_build_object('user_id', m.user_id)
        FROM hangout_members m JOIN users u ON u.id = m.user_id AND u.deleted_at IS NOT NULL
        WHERE m.state <> 3;
    END IF;

    DELETE FROM invites l WHERE l.room_kind = 3
        AND NOT EXISTS (SELECT 1 FROM hangouts h WHERE h.id = l.room_id AND h.deleted_at IS NULL);
    UPDATE invites SET room_kind = 1 WHERE room_kind = 3;

    DROP TABLE hangout_presence, hangout_members, hangouts;
END $$;
