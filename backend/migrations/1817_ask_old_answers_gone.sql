-- A question answered a second time kept the likes, comments, saves and shares of the answer taken back before it,
-- because both have the question's ID (#2926; since then `subject.emptied` takes them away). This takes away what is
-- left from before: whatever is older than the answer a question has now, or anything at all where it has none.
-- An answer a moderator took down is not taken back: while its copy is kept, also on its way back, its question may
-- look unanswered and still have the rows of that answer. Such a question and all copies are left as they are.
-- As the domains do it themselves: threads that began by then go whole and stay reportable for 30 days, pictures are
-- let go of, every number is counted again. Shares have no time, so those of such a question start over.
-- (Tests build this domain without the others.)
DO $$
BEGIN
    IF to_regclass('subject_stats') IS NULL THEN
        RETURN;
    END IF;

    CREATE TEMPORARY TABLE answered_before ON COMMIT DROP AS
    SELECT q.id, a.since
    FROM ask_questions q CROSS JOIN LATERAL (SELECT COALESCE(q.answered_at, now()) AS since) a
    WHERE q.removed_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM content_takedowns k JOIN content_takedown_rows r ON r.action_id = k.action_id
                      WHERE k.subject_type = 18 AND k.subject_id = q.id AND r.table_name = 'ask_questions')
      AND (EXISTS (SELECT 1 FROM comments c WHERE c.subject_type = 18 AND c.subject_id = q.id AND c.created_at < a.since)
        OR EXISTS (SELECT 1 FROM reactions r WHERE r.subject_type = 18 AND r.subject_id = q.id AND r.created_at < a.since)
        OR EXISTS (SELECT 1 FROM bookmarks b WHERE b.subject_type = 18 AND b.subject_id = q.id AND b.created_at < a.since)
        OR (q.answered_at IS NULL
            AND EXISTS (SELECT 1 FROM share_counts s WHERE s.subject_type = 18 AND s.subject_id = q.id)));

    CREATE TEMPORARY TABLE old_comments ON COMMIT DROP AS
    SELECT c.id
    FROM comments c JOIN answered_before q ON c.subject_type = 18 AND c.subject_id = q.id
    LEFT JOIN comments p ON p.id = c.parent_id
    WHERE COALESCE(p.created_at, c.created_at) < q.since;

    -- What is taken away: all of the old comments' own, and the older part of the questions'.
    CREATE TEMPORARY TABLE old_subjects ON COMMIT DROP AS
    SELECT 10 AS subject_type, id, 'infinity'::timestamptz AS since FROM old_comments
    UNION ALL
    SELECT 18, id, since FROM answered_before;

    WITH gone AS (
        DELETE FROM bookmarks b USING old_subjects o
        WHERE b.subject_type = o.subject_type AND b.subject_id = o.id AND b.created_at < o.since
        RETURNING b.collection_id
    )
    UPDATE bookmark_collections c SET item_count = GREATEST(c.item_count - g.items, 0)
    FROM (SELECT collection_id, count(*)::integer AS items FROM gone GROUP BY collection_id) g
    WHERE c.id = g.collection_id;
    DELETE FROM reactions r USING old_subjects o
    WHERE r.subject_type = o.subject_type AND r.subject_id = o.id AND r.created_at < o.since;
    DELETE FROM share_counts s USING old_subjects o WHERE s.subject_type = o.subject_type AND s.subject_id = o.id;
    DELETE FROM reaction_emoji_counts e USING old_subjects o WHERE e.subject_type = o.subject_type AND e.subject_id = o.id;
    DELETE FROM subject_stats s USING old_comments o WHERE s.subject_type = 10 AND s.subject_id = o.id;

    INSERT INTO comment_removed_texts
        (comment_id, parent_id, subject_type, subject_id, author_id, reason, text, was_public, written_at)
    SELECT c.id, c.parent_id, c.subject_type, c.subject_id, c.author_id, 2,
           CASE WHEN c.text <> '' THEN c.text WHEN c.stamp_id IS NOT NULL THEN '（スタンプ）'
                WHEN c.image_asset_id IS NOT NULL THEN '（画像）' ELSE 'コメント' END,
           (c.status = 1 AND (p.id IS NULL OR p.status = 1)) OR c.notified_at IS NOT NULL, c.created_at
    FROM comments c JOIN old_comments o ON o.id = c.id LEFT JOIN comments p ON p.id = c.parent_id;

    -- An upload nobody holds any more is collected like one that was never used.
    IF to_regclass('media_asset_holders') IS NOT NULL THEN
        WITH released AS (
            DELETE FROM media_asset_holders h USING old_comments o
            WHERE h.holder = 'engagement:comment:' || o.id AND h.taken_down_by IS NULL
            RETURNING h.asset_id
        )
        UPDATE media_assets a
        SET holder_count = GREATEST(a.holder_count - r.holds, 0),
            detached_at = CASE WHEN a.holder_count <= r.holds THEN now() ELSE a.detached_at END
        FROM (SELECT asset_id, count(*)::integer AS holds FROM released GROUP BY asset_id) r
        WHERE a.id = r.asset_id;
    END IF;
    DELETE FROM comments c USING old_comments o WHERE c.id = o.id;

    INSERT INTO reaction_emoji_counts (subject_type, subject_id, emoji, count)
    SELECT 18, q.id, r.emoji, count(*)
    FROM answered_before q JOIN reactions r ON r.subject_type = 18 AND r.subject_id = q.id AND r.kind = 3
    GROUP BY q.id, r.emoji;
    UPDATE subject_stats s SET
        like_count = (SELECT count(*) FROM reactions r WHERE r.subject_type = 18 AND r.subject_id = q.id AND r.kind = 1),
        dislike_count = (SELECT count(*) FROM reactions r WHERE r.subject_type = 18 AND r.subject_id = q.id AND r.kind = 2),
        emoji_count = (SELECT count(*) FROM reactions r WHERE r.subject_type = 18 AND r.subject_id = q.id AND r.kind = 3),
        comment_count = (SELECT count(*) FROM comments c LEFT JOIN comments p ON p.id = c.parent_id
                         WHERE c.subject_type = 18 AND c.subject_id = q.id AND c.status = 1
                           AND (c.parent_id IS NULL OR p.status = 1)),
        bookmark_count = (SELECT count(*) FROM bookmarks b JOIN bookmark_collections c ON c.id = b.collection_id
                          WHERE b.subject_type = 18 AND b.subject_id = q.id AND c.is_default),
        share_count = 0
    FROM answered_before q WHERE s.subject_type = 18 AND s.subject_id = q.id;
    -- Ask's own copy of two of them.
    UPDATE ask_questions a SET like_count = s.like_count, comment_count = s.comment_count
    FROM answered_before q JOIN subject_stats s ON s.subject_type = 18 AND s.subject_id = q.id
    WHERE a.id = q.id;
END
$$;
