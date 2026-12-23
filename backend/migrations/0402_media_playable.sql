-- PLAYABLE (tokuly.media.v1.AssetStatus 5): a short video is shown from its
-- first rendition on, while the others are still being made
-- (crates/media/src/lifecycle.rs). Assets from before are READY and stay so.

ALTER TABLE media_assets
    -- The stored results are those of the first step only. Set on a PROCESSING
    -- asset whose next state is PLAYABLE, on a PLAYABLE one, and on a READY one
    -- whose second step was given up on.
    ADD COLUMN rest_pending boolean NOT NULL DEFAULT false;

-- Second steps to do, and what a crashed one left behind.
CREATE INDEX media_assets_playable ON media_assets (updated_at) WHERE status = 5 AND deleted_at IS NULL;

DROP INDEX media_assets_owner_unused;
CREATE INDEX media_assets_owner_unused ON media_assets (owner_id)
    WHERE deleted_at IS NULL AND status IN (1, 2, 3, 5) AND (holder_count = 0 OR status = 1);

DROP INDEX media_assets_unattached;
CREATE INDEX media_assets_unattached ON media_assets (ready_at)
    WHERE status IN (3, 5) AND deleted_at IS NULL AND holder_count = 0;
