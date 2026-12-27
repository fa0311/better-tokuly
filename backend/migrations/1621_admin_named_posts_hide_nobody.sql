-- What names its owner was put on record as hiding them when it was taken down without a case and the moderator was
-- not told whose it is: the owner was erased, or a block was between the two (#2886). For an upload nobody is told, so
-- it was always so. Everything the logs say about such a thing is timed as what it is and hides nobody any more: the
-- decision, the answer to an appeal against it, what was given back or decided instead.
--
-- The thing itself says whether it hides somebody: a thread (22 of tokuly.common.v1.SubjectType) and a reply (23) by
-- `anonymous`, an upload (31) by `shown_unnamed` (0426 completes it) or by being what a reporter handed in (purpose 32
-- of tokuly.media.v1.AssetPurpose); a community (21) and an event (24) never do. What is anonymous, or is gone and says
-- nothing, keeps what it has, and so does what a case hides, as a new decision about it would. (Tests build this domain
-- without communities or media.)
DO $$
BEGIN
    CREATE TEMPORARY TABLE said_hidden ON COMMIT DROP AS
    SELECT subject_type, subject_id FROM moderation_actions WHERE target_hidden AND subject_type IN (21, 22, 23, 24, 31)
    UNION
    SELECT subject_type, subject_id FROM admin_audit_log WHERE target_hidden AND subject_type IN (21, 22, 23, 24, 31);
    ANALYZE said_hidden;
    CREATE TEMPORARY TABLE hiding_nobody (subject_type integer, subject_id uuid) ON COMMIT DROP;
    IF to_regclass('community_replies') IS NOT NULL THEN
        INSERT INTO hiding_nobody
        SELECT s.* FROM said_hidden s JOIN communities c ON c.id = s.subject_id WHERE s.subject_type = 21
        UNION ALL
        SELECT s.* FROM said_hidden s JOIN community_threads t ON t.id = s.subject_id
        WHERE s.subject_type = 22 AND NOT t.anonymous
        UNION ALL
        SELECT s.* FROM said_hidden s JOIN community_replies r ON r.id = s.subject_id
        WHERE s.subject_type = 23 AND NOT r.anonymous
        UNION ALL
        SELECT s.* FROM said_hidden s JOIN community_events e ON e.id = s.subject_id WHERE s.subject_type = 24;
    END IF;
    IF to_regclass('media_assets') IS NOT NULL THEN
        INSERT INTO hiding_nobody
        SELECT s.* FROM said_hidden s JOIN media_assets a ON a.id = s.subject_id
        WHERE s.subject_type = 31 AND NOT a.shown_unnamed AND a.purpose <> 32;
    END IF;
    DELETE FROM hiding_nobody h USING moderation_cases c
    WHERE c.subject_type = h.subject_type AND c.subject_id = h.subject_id AND c.owner_hidden;
    ANALYZE hiding_nobody;

    UPDATE moderation_actions a SET target_hidden = false, untimed = false
    FROM hiding_nobody h
    WHERE a.target_hidden AND a.subject_type = h.subject_type AND a.subject_id = h.subject_id;
    -- A look is no longer counted with others of its hour: those may be apart from it only by what it hid.
    UPDATE admin_audit_log l
    SET target_hidden = false, untimed = false, subject_type = NULL, subject_id = NULL, look_hour = NULL
    FROM hiding_nobody h
    WHERE l.target_hidden AND l.subject_type = h.subject_type AND l.subject_id = h.subject_id;
    DROP TABLE said_hidden, hiding_nobody;
END
$$;
