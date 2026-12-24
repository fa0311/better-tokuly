-- The uploads of shorts deleted by their owner and kept as evidence: nothing shows them any more. The job of 0415 takes
-- them off their public addresses.
--
-- The uploads first and in ID order, like everything that changes a hold.
DO
$$
DECLARE
    gone text[] := ARRAY(
        SELECT 'shorts:short:' || id FROM shorts WHERE status = 4
    );
BEGIN
    PERFORM a.id FROM media_assets a
    WHERE a.id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY(gone) AND NOT keeps)
    ORDER BY a.id FOR UPDATE;
    UPDATE media_asset_holders SET keeps = true WHERE holder = ANY(gone) AND NOT keeps;
END
$$;
