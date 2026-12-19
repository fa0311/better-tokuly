-- Replacing the file a video plays (VideoService.ReplaceVideoFile). A ready
-- video keeps `asset_id` playing while `replacement_asset_id` is processed;
-- when it is ready the two swap in one statement and the old file is kept
-- as `retired_asset_id` for a few minutes, so players that are still on it
-- can finish loading the new one, then deleted.
ALTER TABLE videos
    -- The upload on its way in, held as `video:video:<id>` like `asset_id`.
    ADD COLUMN replacement_asset_id     uuid,
    -- tokuly.video.v1.ProcessingState of the replacement: 1 processing, 3 failed.
    ADD COLUMN replacement_processing   integer,
    ADD COLUMN replacement_error        text NOT NULL DEFAULT '',
    ADD COLUMN replacement_requested_at timestamptz,
    -- When the video last switched to a replaced file (shown to viewers).
    ADD COLUMN replaced_at              timestamptz,
    -- The file it played before, until the sweep deletes it.
    ADD COLUMN retired_asset_id         uuid,
    ADD COLUMN retired_at               timestamptz;

ALTER TABLE videos
    ADD CONSTRAINT videos_replacement_state CHECK (
        (replacement_asset_id IS NULL) = (replacement_processing IS NULL)
        AND (replacement_processing IS NULL OR replacement_processing IN (1, 3))
        AND (replacement_asset_id IS NULL OR replacement_asset_id <> asset_id)
    ) NOT VALID,
    ADD CONSTRAINT videos_retired_state CHECK ((retired_asset_id IS NULL) = (retired_at IS NULL)) NOT VALID;

ALTER TABLE videos VALIDATE CONSTRAINT videos_replacement_state;
ALTER TABLE videos VALIDATE CONSTRAINT videos_retired_state;
