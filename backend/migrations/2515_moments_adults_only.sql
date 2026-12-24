-- Moments and vlogs can be for adults only (crates/core/src/adults_only.rs).
ALTER TABLE moments
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    -- A moderator's mark: the owner cannot take it off.
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
ALTER TABLE moment_vlogs
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
