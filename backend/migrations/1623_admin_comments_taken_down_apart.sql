-- What a takedown of a comment took is kept by that takedown and by no other one (crates/core/src/takedown.rs, "Taken
-- down apart"). Until now the takedown of the content under it had the comment as well, or had it alone where it was
-- down first: then nothing said that the comment was taken down by itself, and it came back with the content.
--
-- Comments are the one kind that hangs on content, is a subject of its own, and is kept in rows: 10 is
-- SUBJECT_TYPE_COMMENT, and 2 MODERATION_ACTION_KIND_REMOVE_CONTENT.

-- 1. The decisions that kept nothing, because the content was down already. What nobody can appeal any more goes with
-- the next run of the job that lets go of final takedowns.
INSERT INTO content_takedowns (action_id, subject_type, subject_id, owner_id, taken_at)
SELECT DISTINCT ON (a.subject_id) a.id, 10, a.subject_id, a.target_user_id, a.created_at
FROM moderation_actions a
JOIN content_takedown_rows r ON r.table_name = 'comments' AND NOT r.is_link AND r.data ->> 'id' = a.subject_id::text
JOIN content_takedowns t ON t.action_id = r.action_id AND t.subject_id <> a.subject_id
WHERE a.kind = 2 AND a.subject_type = 10 AND a.undone_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM content_takedowns own
                  WHERE own.subject_type = 10 AND own.subject_id = a.subject_id AND own.restored_at IS NULL)
ORDER BY a.subject_id, a.created_at DESC
ON CONFLICT (action_id) DO NOTHING;

-- 2. The comment, with its replies and all that is on them, goes over to its own takedown; a reply that is down by
-- itself before the comment it answers.
DO
$$
DECLARE
    moved    record;
    comments text[];
    holders  text[];
    assets   uuid[];
    below    integer;
BEGIN
    FOR moved IN
        SELECT own.action_id AS own, r.action_id AS other, own.subject_id
        FROM content_takedowns own
        JOIN content_takedown_rows r ON r.table_name = 'comments' AND NOT r.is_link
                                    AND r.data ->> 'id' = own.subject_id::text AND r.action_id <> own.action_id
        JOIN content_takedowns t ON t.action_id = r.action_id AND t.subject_id <> own.subject_id
        WHERE own.subject_type = 10 AND own.restored_at IS NULL
        ORDER BY r.data ->> 'parent_id' IS NULL, own.subject_id
    LOOP
        SELECT array_agg(data ->> 'id'), array_agg('engagement:comment:' || (data ->> 'id'))
        INTO comments, holders
        FROM content_takedown_rows
        WHERE action_id = moved.other AND table_name = 'comments' AND NOT is_link
          AND moved.subject_id::text IN (data ->> 'id', data ->> 'parent_id');
        SELECT COALESCE(max(depth), 0) INTO below FROM content_takedown_rows WHERE action_id = moved.own;

        UPDATE content_takedown_rows r SET action_id = moved.own, depth = r.depth + below
        WHERE r.action_id = moved.other
          AND (r.table_name = 'comments' AND NOT r.is_link AND r.data ->> 'id' = ANY (comments)
               OR r.table_name = 'comments' AND r.is_link AND r.data ->> 'reply_to_id' = ANY (comments)
               OR r.table_name = 'comment_mentions' AND r.data ->> 'comment_id' = ANY (comments)
               OR NOT r.is_link AND r.data ->> 'subject_type' = '10' AND r.data ->> 'subject_id' = ANY (comments))
          AND NOT EXISTS (SELECT 1 FROM content_takedown_rows o
                          WHERE o.action_id = moved.own AND o.table_name = r.table_name AND o.is_link = r.is_link
                            AND o.row_key = r.row_key);
        -- What its own takedown had already.
        DELETE FROM content_takedown_rows r
        WHERE r.action_id = moved.other
          AND (r.table_name = 'comments' AND NOT r.is_link AND r.data ->> 'id' = ANY (comments)
               OR r.table_name = 'comments' AND r.is_link AND r.data ->> 'reply_to_id' = ANY (comments)
               OR r.table_name = 'comment_mentions' AND r.data ->> 'comment_id' = ANY (comments)
               OR NOT r.is_link AND r.data ->> 'subject_type' = '10' AND r.data ->> 'subject_id' = ANY (comments));
        -- The replies that stay and name one of these.
        INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
        SELECT moved.own, domain, depth, 'comments', 'reply_to_id' || row_key, true,
               jsonb_build_object('id', data -> 'id', 'reply_to_id', data -> 'reply_to_id')
        FROM content_takedown_rows
        WHERE action_id = moved.other AND table_name = 'comments' AND NOT is_link AND data ->> 'reply_to_id' = ANY (comments)
        ON CONFLICT DO NOTHING;

        -- Their pictures (crates/media/src/takedown.rs, `hand_over`).
        SELECT array_agg(id ORDER BY id) INTO assets
        FROM (SELECT a.id FROM media_assets a
              WHERE a.id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY (holders))
                AND a.id IN (SELECT asset_id FROM media_asset_holders WHERE holder = 'admin:takedown:' || moved.other)
              ORDER BY a.id FOR UPDATE) held;
        CONTINUE WHEN assets IS NULL;
        INSERT INTO media_asset_holders (asset_id, holder, open, unnamed, ends_at, keeps, addressed)
        SELECT asset_id, 'admin:takedown:' || moved.own, open, unnamed, ends_at, keeps, addressed
        FROM media_asset_holders WHERE asset_id = ANY (assets) AND holder = 'admin:takedown:' || moved.other
        ON CONFLICT DO NOTHING;
        UPDATE media_asset_holders SET taken_down_by = moved.own
        WHERE asset_id = ANY (assets) AND holder = ANY (holders) AND taken_down_by = moved.other;
        DELETE FROM media_asset_holders h
        WHERE h.asset_id = ANY (assets) AND h.holder = 'admin:takedown:' || moved.other
          AND NOT EXISTS (SELECT 1 FROM media_asset_holders s
                          WHERE s.asset_id = h.asset_id AND s.taken_down_by = moved.other AND s.holder <> h.holder);
        UPDATE media_assets a
        SET holder_count = (SELECT count(*) FROM media_asset_holders h WHERE h.asset_id = a.id),
            taken_down_by = CASE WHEN a.taken_down_by = moved.other
                                  AND NOT EXISTS (SELECT 1 FROM media_asset_holders h
                                                  WHERE h.asset_id = a.id AND h.holder = 'admin:takedown:' || moved.other)
                                 THEN moved.own ELSE a.taken_down_by END
        WHERE a.id = ANY (assets);
    END LOOP;
END
$$;

-- 3. The pin of a comment ends with its takedown. Emptied here from now on, not as the comment comes back.
UPDATE content_takedown_rows r SET data = r.data || '{"pinned_at": null}'
FROM content_takedowns t
WHERE t.subject_type = 10 AND r.action_id = t.action_id AND r.table_name = 'comments' AND NOT r.is_link
  AND r.data ->> 'id' = t.subject_id::text AND r.data ->> 'pinned_at' IS NOT NULL;
