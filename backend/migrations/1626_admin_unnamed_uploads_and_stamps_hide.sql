-- Cases about an upload or a stamp that hides its owner, stored as if it hid nobody. Two kinds, and both hide them from
-- now on, with what was decided and looked at about them, as a new case does (`owners.rs`):
--
-- - One about nobody (#2936): the owner was erased, or the thing was gone, before the case was opened. Whoever is
--   involved could handle it and see who reported it.
-- - One that names the owner of a picture which an anonymous post or question had shown before (#3022). A server that
--   went from before screening (0401) straight to a version with 0424 did not mark such pictures until 0426. A screening
--   of what was there already (`tokuly screening backfill`) in between opened cases by name.
--
-- What says so outlives the thing: an upload's row stays when its content is deleted, with `shown_unnamed` (0426
-- completes it) or as what a reporter handed in (purpose 32 of tokuly.media.v1.AssetPurpose); a stamp somebody made
-- themselves has the page of the stamps for its path in the case, one of a pack the pack's page; and chat keeps where a
-- stamp was sent. What none of these knows keeps what it has. 14 of tokuly.common.v1.SubjectType is a stamp, 31 an
-- upload. (Tests build this domain without the others.)
DO $$
BEGIN
    CREATE TEMPORARY TABLE unnamed (subject_type integer, subject_id uuid) ON COMMIT DROP;
    INSERT INTO unnamed
    SELECT subject_type, subject_id FROM moderation_cases
    WHERE subject_type IN (14, 31) AND (owner_hidden OR (subject_type = 14 AND subject_path = '/stamps'));
    IF to_regclass('media_assets') IS NOT NULL THEN
        INSERT INTO unnamed SELECT 31, id FROM media_assets WHERE shown_unnamed OR purpose = 32;
    END IF;
    IF to_regclass('stamps') IS NOT NULL THEN
        INSERT INTO unnamed SELECT 14, id FROM stamps WHERE owner_id IS NOT NULL;
    END IF;
    IF to_regclass('chat_moderated') IS NOT NULL THEN
        INSERT INTO unnamed SELECT subject_type, subject_id FROM chat_moderated WHERE subject_type IN (14, 31);
    END IF;

    -- Since when an anonymous post or question showed an upload: the ID of either says when it was written.
    CREATE TEMPORARY TABLE unnamed_since (subject_id uuid, since timestamptz) ON COMMIT DROP;
    IF to_regclass('community_moderated') IS NOT NULL THEN
        INSERT INTO unnamed_since
        SELECT subject_id, uuid_extract_timestamp(post_id) FROM community_moderated WHERE subject_type = 31;
    END IF;
    IF to_regclass('ask_unnamed_uploads') IS NOT NULL THEN
        INSERT INTO unnamed_since SELECT asset_id, uuid_extract_timestamp(item_id) FROM ask_unnamed_uploads;
    END IF;
    INSERT INTO unnamed SELECT 31, subject_id FROM unnamed_since;
    ANALYZE unnamed;
    ANALYZE unnamed_since;

    CREATE TEMPORARY TABLE hides ON COMMIT DROP AS
    SELECT c.id AS case_id, c.subject_type, c.subject_id, c.subject_owner_id AS owner_id, c.created_at
    FROM moderation_cases c
    WHERE c.subject_type IN (14, 31) AND NOT c.owner_hidden AND c.subject_owner_id IS NULL
      AND EXISTS (SELECT 1 FROM unnamed u WHERE u.subject_type = c.subject_type AND u.subject_id = c.subject_id)
    UNION
    -- An upload that was shown by name when its case was opened, and without one only later, was named rightly.
    SELECT c.id, c.subject_type, c.subject_id, c.subject_owner_id, c.created_at
    FROM moderation_cases c JOIN unnamed_since s ON s.subject_id = c.subject_id AND s.since < c.created_at
    WHERE c.subject_type = 31 AND c.automatic AND NOT c.owner_hidden AND c.subject_owner_id IS NOT NULL;
    ANALYZE hides;
    UPDATE moderation_cases c SET owner_hidden = true FROM hides h WHERE c.id = h.case_id;

    -- What was decided in such a case, or without one: about nobody, or about whom the case had named.
    CREATE TEMPORARY TABLE decided ON COMMIT DROP AS
    SELECT a.id, h.subject_type, h.subject_id, a.target_user_id, a.created_at
    FROM moderation_actions a JOIN hides h ON h.case_id = a.case_id
    WHERE NOT a.target_hidden
    UNION
    SELECT a.id, a.subject_type, a.subject_id, a.target_user_id, a.created_at
    FROM moderation_actions a JOIN hides h ON h.subject_type = a.subject_type AND h.subject_id = a.subject_id
    WHERE a.case_id IS NULL AND NOT a.target_hidden AND a.target_user_id = h.owner_id AND a.created_at >= h.created_at
    UNION
    SELECT a.id, a.subject_type, a.subject_id, a.target_user_id, a.created_at
    FROM moderation_actions a
    WHERE a.subject_type IN (14, 31) AND a.case_id IS NULL AND NOT a.target_hidden AND a.target_user_id IS NULL
      AND EXISTS (SELECT 1 FROM unnamed u WHERE u.subject_type = a.subject_type AND u.subject_id = a.subject_id);
    ANALYZE decided;
    UPDATE moderation_actions a SET target_hidden = true, subject_type = d.subject_type, subject_id = d.subject_id
    FROM decided d WHERE a.id = d.id;

    -- The log's entries about the case, the thing and an appeal, and those a decision wrote about the account: they are
    -- of its transaction and so of its time. A look is no longer counted with others of its hour (1621).
    UPDATE admin_audit_log l
    SET target_hidden = true, subject_type = e.subject_type, subject_id = e.subject_id, look_hour = NULL
    FROM (
        SELECT l.id, h.subject_type, h.subject_id
        FROM hides h JOIN admin_audit_log l ON l.target_type = 'case' AND l.target_id = h.case_id::text
        UNION
        SELECT l.id, h.subject_type, h.subject_id
        FROM hides h JOIN admin_audit_log l
            ON l.target_type = 'subject' AND l.target_id = h.subject_type || ':' || h.subject_id
        WHERE l.target_user_id = h.owner_id AND l.created_at >= h.created_at
        UNION
        SELECT l.id, u.subject_type, u.subject_id
        FROM admin_audit_log l JOIN unnamed u ON l.target_id = u.subject_type || ':' || u.subject_id
        WHERE l.target_type = 'subject' AND l.target_user_id IS NULL AND NOT l.target_hidden
        UNION
        SELECT l.id, d.subject_type, d.subject_id
        FROM decided d JOIN moderation_appeals p ON p.action_id = d.id
        JOIN admin_audit_log l ON l.target_type = 'appeal' AND l.target_id = p.id::text
        UNION
        SELECT l.id, d.subject_type, d.subject_id
        FROM decided d JOIN admin_audit_log l
            ON l.target_type = 'user' AND l.target_user_id = d.target_user_id AND l.created_at = d.created_at
    ) e
    WHERE l.id = e.id AND NOT l.target_hidden;

    -- Where they were shown stays known for as long as the case (`HiddenOwners::is_party`).
    IF to_regclass('chat_moderated_asked') IS NOT NULL THEN
        INSERT INTO chat_moderated_asked (subject_type, subject_id)
        SELECT DISTINCT subject_type, subject_id FROM hides ON CONFLICT DO NOTHING;
    END IF;
    IF to_regclass('community_moderated') IS NOT NULL THEN
        UPDATE community_moderated k SET asked = true
        FROM hides h WHERE k.subject_type = 31 AND h.subject_type = 31 AND k.subject_id = h.subject_id AND NOT k.asked;
    END IF;
    IF to_regclass('ask_unnamed_uploads') IS NOT NULL THEN
        UPDATE ask_unnamed_uploads k SET asked = true
        FROM hides h WHERE h.subject_type = 31 AND k.asset_id = h.subject_id AND NOT k.asked;
    END IF;
    DROP TABLE unnamed, unnamed_since, hides, decided;
END
$$;
