-- The uploads of removed threads, replies and events, and of closed communities, kept until their retention is over:
-- nothing shows them any more. The job of 0415 takes them off their public addresses.
--
-- The uploads first and in ID order, like everything that changes a hold.
DO
$$
DECLARE
    gone text[] := ARRAY(
        SELECT 'community:thread:' || t.id AS holder
        FROM community_threads t JOIN communities c ON c.id = t.community_id
        WHERE (t.deleted_at IS NOT NULL OR c.deleted_at IS NOT NULL) AND t.purged_at IS NULL AND t.asset_ids <> '{}'
        UNION ALL
        SELECT 'community:reply:' || r.id
        FROM community_replies r
        JOIN community_threads t ON t.id = r.thread_id
        JOIN communities c ON c.id = r.community_id
        WHERE (r.deleted_at IS NOT NULL OR t.deleted_at IS NOT NULL OR c.deleted_at IS NOT NULL)
          AND r.purged_at IS NULL AND r.asset_ids <> '{}'
        UNION ALL
        SELECT 'community:event:' || e.id
        FROM community_events e JOIN communities c ON c.id = e.community_id
        WHERE (e.deleted_at IS NOT NULL OR c.deleted_at IS NOT NULL) AND e.purged_at IS NULL
          AND e.cover_asset_id IS NOT NULL
        UNION ALL
        SELECT slot || c.id
        FROM communities c, unnest(ARRAY['community:icon:', 'community:banner:']) AS slot
        WHERE c.deleted_at IS NOT NULL AND c.purged_at IS NULL
    );
BEGIN
    PERFORM a.id FROM media_assets a
    WHERE a.id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY(gone) AND NOT keeps)
    ORDER BY a.id FOR UPDATE;
    UPDATE media_asset_holders SET keeps = true WHERE holder = ANY(gone) AND NOT keeps;
END
$$;
