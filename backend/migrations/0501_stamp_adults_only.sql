-- A stamp pack can be for adults only (crates/core/src/adults_only.rs).
ALTER TABLE stamp_packs
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    -- A moderator's mark: the creator cannot take it off.
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
