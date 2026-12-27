-- What was decided about an account while it was erased went on naming it (#2865). As its erasure does (`cleanup.rs`).
UPDATE moderation_cases SET subject_owner_id = NULL
WHERE subject_owner_id IN (SELECT id FROM users WHERE deleted_at IS NOT NULL);

UPDATE moderation_actions SET target_user_id = NULL, subject_title = ''
WHERE target_user_id IN (SELECT id FROM users WHERE deleted_at IS NOT NULL);

UPDATE admin_audit_log
SET target_user_id = NULL, look_hour = NULL, target_id = CASE WHEN target_type = 'user' THEN '' ELSE target_id END,
    before = CASE WHEN action = 'user.birthdate_changed' THEN NULL ELSE before END,
    after = CASE WHEN action = 'user.birthdate_changed' THEN NULL ELSE after END
WHERE target_user_id IN (SELECT id FROM users WHERE deleted_at IS NOT NULL);

-- The page of an account that was erased already was logged with its ID, and named nobody.
UPDATE admin_audit_log SET target_id = '', look_hour = NULL
WHERE target_type = 'user' AND target_user_id IS NULL AND target_id <> ''
  AND target_id IN (SELECT id::text FROM users WHERE deleted_at IS NOT NULL);

-- A case about a message of an anonymous group whose author was erased before the report hides them all the same, and
-- so do the decisions and entries about it: whoever is in the group is kept out (#2886). Only such messages (11 of
-- tokuly.common.v1.SubjectType) are written down in chat_moderated. (Tests build this domain without chat.)
DO $$
BEGIN
    IF to_regclass('chat_moderated') IS NULL THEN
        RETURN;
    END IF;
    CREATE TEMPORARY TABLE hiding_nobody ON COMMIT DROP AS
    SELECT m.id AS case_id, m.subject_type, m.subject_id
    FROM moderation_cases m JOIN chat_moderated k ON k.subject_type = m.subject_type AND k.subject_id = m.subject_id
    WHERE m.subject_type = 11 AND m.subject_owner_id IS NULL AND NOT m.owner_hidden;
    ANALYZE hiding_nobody;

    UPDATE moderation_cases m SET owner_hidden = true FROM hiding_nobody h WHERE m.id = h.case_id;
    UPDATE moderation_actions a SET target_hidden = true, subject_type = h.subject_type, subject_id = h.subject_id
    FROM hiding_nobody h WHERE a.case_id = h.case_id AND NOT a.target_hidden;
    -- Taken down without a case.
    UPDATE moderation_actions a SET target_hidden = true
    FROM chat_moderated k
    WHERE a.subject_type = 11 AND k.subject_type = 11 AND k.subject_id = a.subject_id
      AND a.target_user_id IS NULL AND NOT a.target_hidden;
    UPDATE admin_audit_log l
    SET target_hidden = true, subject_type = h.subject_type, subject_id = h.subject_id, look_hour = NULL
    FROM hiding_nobody h WHERE l.target_type = 'case' AND l.target_id = h.case_id::text AND NOT l.target_hidden;
    UPDATE admin_audit_log l SET target_hidden = true, subject_type = 11, subject_id = k.subject_id
    FROM chat_moderated k
    WHERE k.subject_type = 11 AND l.target_type = 'subject' AND l.target_id = '11:' || k.subject_id
      AND l.target_user_id IS NULL AND NOT l.target_hidden;
END
$$;
