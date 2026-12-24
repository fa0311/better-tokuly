-- Videos are made again while they are watched (crates/media/src/remake.rs).

ALTER TABLE media_assets
    -- The ladder a video's renditions were made by (`process::ladder::VERSION`); 0 is any from before this file.
    ADD COLUMN ladder_version integer NOT NULL DEFAULT 0,
    -- Since when a READY video waits for better renditions.
    ADD COLUMN remake_since timestamptz;
