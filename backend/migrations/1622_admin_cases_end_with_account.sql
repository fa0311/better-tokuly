-- An account's erasure ends the cases about it, which then no longer say which account it was (`cleanup.rs`, #2886).
-- 1 of tokuly.common.v1.SubjectType is an account; every other case goes on knowing its subject.
ALTER TABLE moderation_cases ALTER COLUMN subject_id DROP NOT NULL;

CREATE TEMPORARY TABLE ended ON COMMIT DROP AS
SELECT c.id, c.status = 'resolved' AND c.resolution IS NOT NULL AS decided
FROM moderation_cases c JOIN users u ON u.id = c.subject_id
WHERE c.subject_type = 1 AND u.deleted_at IS NOT NULL;
ANALYZE ended;

UPDATE moderation_cases c
SET subject_id = NULL, subject_owner_id = NULL, subject_title = '', subject_path = '', reported_content = '',
    original_url = '', status = 'resolved', resolved_at = COALESCE(c.resolved_at, now()),
    resolution_reason = CASE WHEN c.status = 'open' THEN 'account deleted' ELSE c.resolution_reason END
FROM ended e WHERE c.id = e.id;

UPDATE moderation_actions a SET subject_id = NULL, subject_title = ''
FROM ended e WHERE a.case_id = e.id AND a.subject_type = 1;

ALTER TABLE moderation_cases ADD CONSTRAINT moderation_cases_subject_known
    CHECK (subject_id IS NOT NULL OR (subject_type = 1 AND status = 'resolved'));

-- Whoever reported it in a case that nobody decided was never told (`notices::reported_account_deleted`). They are now
-- if they reported it in the last 90 days: of what was years ago a notice helps nobody. That is how long evidence is
-- kept by default (TOKULY_MODERATION_EVIDENCE_DAYS); a migration does not know what a server set. Everybody else finds
-- "account deleted" at the report in their own list (1107).
INSERT INTO outbox (topic, key, data)
SELECT 'notify.requested', reporter_id, jsonb_build_object(
    'user_id', reporter_id,
    'kind', 'system.report_resolved',
    'actor_id', NULL,
    'title', jsonb_build_object('ja', '通報ありがとう！', 'en', 'Thanks for your report!'),
    'body', jsonb_build_object(
        'ja', '通報してくれたアカウントは削除されたよ。もうTokulyにいないから、通報の確認はここで終わりにするね。',
        'en', 'The account you reported has been deleted. It is no longer on Tokuly, so your report is closed.'),
    'image_url', NULL,
    'path', '/notifications',
    'subject', NULL,
    'collapse_key', 'report-resolved:' || case_id,
    'inbox', true,
    'push', false,
    'data', jsonb_build_object('case_id', case_id, 'account_deleted', true))
FROM (SELECT DISTINCT r.case_id, r.reporter_id
      FROM ended e
      JOIN moderation_reports r ON r.case_id = e.id
      JOIN users u ON u.id = r.reporter_id AND u.deleted_at IS NULL
      WHERE NOT e.decided AND r.created_at > now() - interval '90 days') untold;
