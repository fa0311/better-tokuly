-- What was deleted while a report, a case or its own domain still keeps it leaves its public address
-- (crates/media/src/assets.rs, "Withdrawn assets"). Deleting sees to that itself from this version on; for what was
-- deleted before it, the migrations of the domains (1006, 1803, 2305, 2510) mark their holders as only keeping the
-- files, and this job goes over every upload that is only kept (crates/media/src/withdrawing.rs). A process of this
-- version does it, and starts after all of them.
SELECT enqueue_jobs('media.withdraw_kept', ARRAY['{}'::jsonb], ARRAY['media.withdraw_kept:pass'], NULL, 12);

-- A replaced video file is shown to whoever has it playing for its ten minutes; only then is it withdrawn.
-- (The uploads first and in ID order, like everything that changes a hold.)
DO
$$
BEGIN
    PERFORM a.id FROM media_assets a
    WHERE a.id IN (SELECT asset_id FROM media_asset_holders WHERE keeps AND holder LIKE 'video:retired:%')
    ORDER BY a.id FOR UPDATE;
    UPDATE media_asset_holders SET keeps = false WHERE keeps AND holder LIKE 'video:retired:%';
END
$$;
