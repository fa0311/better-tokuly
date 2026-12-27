-- A thread or reply that names its author, taken down without a case after they were erased, was put on record as one
-- that hides them (#2886). The post says that it does not, so the decision and the log's entry about it hide nobody
-- either, and are timed as such. One that is anonymous, or is gone and says nothing, keeps what it has. (22 and 23 of
-- tokuly.common.v1.SubjectType. Tests build this domain without communities.)
DO $$
BEGIN
    IF to_regclass('community_replies') IS NULL THEN
        RETURN;
    END IF;
    CREATE TEMPORARY TABLE hiding_nobody ON COMMIT DROP AS
    SELECT h.subject_type, h.subject_id
    FROM (SELECT subject_type, subject_id FROM moderation_actions
          WHERE target_hidden AND case_id IS NULL AND target_user_id IS NULL
          UNION
          SELECT subject_type, subject_id FROM admin_audit_log
          WHERE target_hidden AND action = 'content.removed' AND after ->> 'case_id' IS NULL AND target_user_id IS NULL) h
    WHERE (h.subject_type = 22 AND EXISTS (SELECT 1 FROM community_threads t WHERE t.id = h.subject_id AND NOT t.anonymous))
       OR (h.subject_type = 23 AND EXISTS (SELECT 1 FROM community_replies r WHERE r.id = h.subject_id AND NOT r.anonymous));
    ANALYZE hiding_nobody;

    UPDATE moderation_actions a SET target_hidden = false, untimed = false
    FROM hiding_nobody h
    WHERE a.subject_type = h.subject_type AND a.subject_id = h.subject_id
      AND a.target_hidden AND a.case_id IS NULL AND a.target_user_id IS NULL;
    UPDATE admin_audit_log l SET target_hidden = false, untimed = false, subject_type = NULL, subject_id = NULL
    FROM hiding_nobody h
    WHERE l.subject_type = h.subject_type AND l.subject_id = h.subject_id
      AND l.target_hidden AND l.action = 'content.removed' AND l.after ->> 'case_id' IS NULL AND l.target_user_id IS NULL;
    DROP TABLE hiding_nobody;
END
$$;
