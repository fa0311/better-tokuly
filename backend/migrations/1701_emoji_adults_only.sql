-- A custom emoji can be for adults only (crates/core/src/adults_only.rs).
-- Once it is approved only moderators change an emoji, so the mark needs no
-- record of who set it.
ALTER TABLE emojis ADD COLUMN adults_only boolean NOT NULL DEFAULT false;
