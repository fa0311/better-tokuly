-- A reply that moderators took down while its thread was down was passed over: it has no mark of its own, and comes back
-- with the thread. It gets the mark it would have had. (Tests build this domain without the decisions.)
--
-- 23 is SUBJECT_TYPE_COMMUNITY_REPLY, 2 MODERATION_ACTION_KIND_REMOVE_CONTENT, and state 1 a reply that is counted.
DO
$$
BEGIN
    IF to_regclass('moderation_actions') IS NULL THEN
        RETURN;
    END IF;

    WITH decided AS (
        SELECT subject_id, max(created_at) AS at
        FROM moderation_actions
        WHERE kind = 2 AND subject_type = 23 AND undone_at IS NULL
        GROUP BY subject_id
    ), marked AS (
        UPDATE community_replies r SET deleted_at = decided.at
        FROM decided, community_threads t
        WHERE r.id = decided.subject_id AND r.deleted_at IS NULL
          AND t.id = r.thread_id AND t.deleted_at IS NOT NULL
        RETURNING r.thread_id, r.state
    ), counted AS (
        SELECT thread_id, count(*)::integer AS replies FROM marked WHERE state = 1 GROUP BY thread_id
    )
    UPDATE community_threads t
    SET reply_count = greatest(t.reply_count - counted.replies, 0),
        hot_score = community_hot_score(greatest(t.reply_count - counted.replies, 0), t.like_count, t.comment_count,
                                        t.created_at, t.last_activity_at, now())
    FROM counted WHERE t.id = counted.thread_id;
END
$$;
