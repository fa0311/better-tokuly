-- An account's erasure ends the reports about it, which then no longer say which account it was
-- (`reports::end_about_account`, #2886). 1 of tokuly.common.v1.SubjectType is an account; 5 of
-- tokuly.engagement.v1.ReportStatus: it was deleted before anybody decided.
ALTER TABLE reports
    ALTER COLUMN subject_id DROP NOT NULL,
    DROP CONSTRAINT reports_status_check;

UPDATE reports r
SET subject_id = NULL, subject_owner_id = NULL, subject_title = '', subject_path = '',
    status = CASE WHEN r.status = 1 THEN 5 ELSE r.status END, resolved_at = COALESCE(r.resolved_at, now())
FROM users u
WHERE r.subject_type = 1 AND u.id = r.subject_id AND u.deleted_at IS NOT NULL;

ALTER TABLE reports
    ADD CONSTRAINT reports_status_check CHECK (status BETWEEN 1 AND 5),
    ADD CONSTRAINT reports_subject_known CHECK (subject_id IS NOT NULL OR (subject_type = 1 AND status <> 1));
