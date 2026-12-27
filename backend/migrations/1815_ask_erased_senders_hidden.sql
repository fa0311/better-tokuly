-- What somebody was sent hides its sender (35, SUBJECT_TYPE_RECEIVED_QUESTION of tokuly.common.v1.SubjectType), also
-- when the sender was erased before the case was opened: nobody is named, and who was asked is kept out all the same
-- (#2886). The decisions and entries about such a case go with it. (Tests build this domain without admin.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NULL THEN
        RETURN;
    END IF;
    CREATE TEMPORARY TABLE hiding_erased_sender ON COMMIT DROP AS
    SELECT id AS case_id, subject_type, subject_id FROM moderation_cases
    WHERE subject_type = 35 AND subject_owner_id IS NULL AND NOT owner_hidden;
    ANALYZE hiding_erased_sender;

    UPDATE moderation_cases m SET owner_hidden = true FROM hiding_erased_sender h WHERE m.id = h.case_id;
    UPDATE moderation_actions a SET target_hidden = true, subject_type = h.subject_type, subject_id = h.subject_id
    FROM hiding_erased_sender h WHERE a.case_id = h.case_id AND NOT a.target_hidden;
    -- Taken down without a case.
    UPDATE moderation_actions SET target_hidden = true
    WHERE subject_type = 35 AND target_user_id IS NULL AND NOT target_hidden;
    UPDATE admin_audit_log l
    SET target_hidden = true, subject_type = h.subject_type, subject_id = h.subject_id, look_hour = NULL
    FROM hiding_erased_sender h WHERE l.target_type = 'case' AND l.target_id = h.case_id::text AND NOT l.target_hidden;
    UPDATE admin_audit_log SET target_hidden = true, subject_type = 35, subject_id = split_part(target_id, ':', 2)::uuid
    WHERE target_type = 'subject' AND target_id LIKE '35:%' AND target_user_id IS NULL AND NOT target_hidden;
END
$$;

-- A picture that was sent without a name before screening says so itself: 0424 looked before 1801 marked its holders.
UPDATE media_assets a SET shown_unnamed = true
FROM ask_unnamed_uploads k WHERE a.id = k.asset_id AND NOT a.shown_unnamed;
