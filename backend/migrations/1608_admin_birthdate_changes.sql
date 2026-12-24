-- The birthdates of a correction are kept in `birthdate_changes` (0110), which is read for a case about the person
-- only. The corrections made before it move there from the audit log, which every admin reads.
INSERT INTO birthdate_changes (user_id, origin, previous, birthdate, reason, created_at, decided_by, decided_at)
SELECT target_user_id, 'moderator', (before ->> 'birthdate')::date, (after ->> 'birthdate')::date, reason, created_at,
       actor_id, created_at
FROM admin_audit_log
WHERE action = 'user.birthdate_changed' AND target_user_id IS NOT NULL AND after ->> 'birthdate' IS NOT NULL
ORDER BY id;

UPDATE admin_audit_log SET before = NULL, after = NULL
WHERE action = 'user.birthdate_changed' AND (before IS NOT NULL OR after IS NOT NULL);
