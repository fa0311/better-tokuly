-- Streams and clips can be for adults only (crates/core/src/adults_only.rs).
-- A clip follows its source as well, whose mark is not copied here.
ALTER TABLE live_streams
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    -- A moderator's mark: the owner cannot take it off.
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
ALTER TABLE live_clips
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
