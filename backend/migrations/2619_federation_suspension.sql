-- A suspension hides an account elsewhere until it ends (docs/domains/federation.md, "A suspended account").

-- Whether other servers were last told that the account is suspended (`toot:suspended` in its actor). Every account was
-- told nothing of the kind so far: one suspended before this said farewell instead and is no longer `enabled`.
ALTER TABLE federation_accounts ADD COLUMN told_suspended boolean NOT NULL DEFAULT false;

-- `held`: not sent while the account is suspended, sent after.
ALTER TABLE federation_deliveries
    DROP CONSTRAINT federation_deliveries_status_check,
    ADD CONSTRAINT federation_deliveries_status_check
        CHECK (status IN ('pending', 'retrying', 'held', 'delivered', 'failed', 'cancelled'));

-- Notes that were to go out while their author was suspended, and how (`publishing::Publication`): they do when the
-- suspension ends. The note itself is the notes domain's (no foreign key).
CREATE TABLE federation_held_notes (
    note_id     uuid PRIMARY KEY,
    author_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    publication jsonb       NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX federation_held_notes_author ON federation_held_notes (author_id);

-- Since when an account elsewhere is known to say that its own server suspended it, NULL if it does not. Staff's
-- suspension of it here is `suspended_at`.
ALTER TABLE federation_remote_actors ADD COLUMN suspended_there_at timestamptz;
