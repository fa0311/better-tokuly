-- Closes the cases that screening opened about uploads nobody had shown to
-- everyone (0403 gave those back): opened by mistake, decided by nobody. Media
-- has no case for the upload any more while ours is still open, which is how
-- they are found. What moderators did stays in the audit log; the case keeps no
-- upload, so nobody can look at one through it. (Tests build this domain
-- without media.)
DO $$
BEGIN
    IF to_regclass('media_screenings') IS NULL THEN
        RETURN;
    END IF;

    CREATE TEMPORARY TABLE opened_by_mistake ON COMMIT DROP AS
    SELECT c.id, c.subject_id, c.subject_owner_id, c.upload_held
    FROM moderation_cases c JOIN media_screenings s ON s.asset_id = c.subject_id
    WHERE c.subject_type = 31 AND c.status = 'open' AND c.automatic AND c.report_count = 0
      AND NOT s.matched AND s.case_opened_at IS NULL AND s.decided_at IS NULL;

    UPDATE moderation_cases
    SET status = 'resolved', resolution = 1, resolution_reason = 'opened by mistake', resolved_at = now(),
        evidence_held = false
    WHERE id IN (SELECT id FROM opened_by_mistake);

    INSERT INTO admin_audit_log (action, target_type, target_id, reason, before, after)
    SELECT 'case.resolved', 'case', id::text, 'opened by mistake', '{"status": "open"}',
           '{"status": "resolved", "action": "dismiss", "content_removed": false}'
    FROM opened_by_mistake;

    -- Their owners were told that the upload is being reviewed.
    INSERT INTO outbox (topic, key, data)
    SELECT 'notify.requested', subject_owner_id, jsonb_build_object(
        'user_id', subject_owner_id,
        'kind', 'system.content_released',
        'actor_id', NULL,
        'title', jsonb_build_object(
            'ja', 'お預かりしていた画像・動画をお返ししました',
            'en', 'Your picture or video is yours to use again'),
        'body', jsonb_build_object(
            'ja', 'まだどこにも公開されていなかったため、運営による確認を取りやめました。友達への投稿などにお使いいただけます。ご迷惑をおかけしました。',
            'en', 'It had not been posted to everyone, so the Tokuly team did not need to review it. You can post it to your friends, for example. Sorry for the trouble.'),
        'image_url', NULL,
        'path', '/notifications',
        'subject', jsonb_build_array(31, subject_id),
        'collapse_key', NULL,
        'inbox', true,
        'push', true)
    FROM opened_by_mistake
    WHERE upload_held AND subject_owner_id IS NOT NULL;
END
$$;
