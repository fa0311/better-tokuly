-- The uploads of deleted moments with the reactions on them, of replaced and removed reactions, and of deleted vlogs, kept
-- for reports: nothing shows them any more. The job of 0415 takes them off their public addresses.
--
-- The uploads first and in ID order, like everything that changes a hold.
DO
$$
DECLARE
    gone text[] := ARRAY(
        SELECT 'moments:moment:' || id AS holder FROM moments WHERE deleted_at IS NOT NULL
        UNION ALL
        SELECT 'moments:reaction:' || r.id
        FROM moment_reactions r JOIN moments m ON m.id = r.moment_id
        WHERE (r.removed_at IS NOT NULL OR m.deleted_at IS NOT NULL) AND r.asset_id IS NOT NULL
        UNION ALL
        SELECT 'moments:vlog:' || id FROM moment_vlogs WHERE deleted_at IS NOT NULL
    );
BEGIN
    PERFORM a.id FROM media_assets a
    WHERE a.id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY(gone) AND NOT keeps)
    ORDER BY a.id FOR UPDATE;
    UPDATE media_asset_holders SET keeps = true WHERE holder = ANY(gone) AND NOT keeps;
END
$$;
