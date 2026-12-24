-- Notes and stories can be for adults only (crates/core/src/adults_only.rs).
ALTER TABLE notes
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    -- A moderator's mark: the author cannot take it off.
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
ALTER TABLE stories
    ADD COLUMN adults_only          boolean NOT NULL DEFAULT false,
    ADD COLUMN adults_only_by_staff boolean NOT NULL DEFAULT false;
