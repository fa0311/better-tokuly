-- The accounts on other servers a published note names (`@name@host`): they are
-- sent the note, its edits and its deletion like the followers.
CREATE TABLE federation_note_mentions (
    note_id   uuid NOT NULL REFERENCES federation_notes (note_id) ON DELETE CASCADE,
    -- As the text writes it, lowercase: `@name@host`.
    address   text NOT NULL,
    actor_uri text NOT NULL REFERENCES federation_remote_actors (uri) ON DELETE CASCADE,
    PRIMARY KEY (note_id, address)
);

CREATE INDEX federation_note_mentions_actor ON federation_note_mentions (actor_uri);

-- SHA-256 of the actor document the followers' servers were last sent, so that a
-- change of the profile nobody outside sees sends nothing. NULL: not known, the
-- next change is sent.
ALTER TABLE federation_accounts ADD COLUMN announced bytea;
