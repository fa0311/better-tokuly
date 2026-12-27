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
