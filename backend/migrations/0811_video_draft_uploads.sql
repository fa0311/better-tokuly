-- A draft shows its uploads to its owner alone (crates/video/src/videos.rs, `show_uploads_in`). Until now they stayed
-- shown to whom the video was for, also when it was taken back: whoever had kept an address went on opening it. The
-- trigger on the holders (0417_media_places.sql) sends them to new addresses.
--
-- The uploads first and in ID order, like everything that changes who sees them.
DO
$$
BEGIN
    PERFORM id FROM media_assets
    WHERE id IN (SELECT h.asset_id FROM videos v
                 JOIN media_asset_holders h ON h.holder IN ('video:video:' || v.id, 'video:retired:' || v.id)
                 WHERE v.status = 1)
    ORDER BY id FOR UPDATE;
END
$$;

UPDATE media_asset_holders h SET open = false
FROM videos v
WHERE v.status = 1 AND h.holder IN ('video:video:' || v.id, 'video:retired:' || v.id) AND h.open IS DISTINCT FROM false;
