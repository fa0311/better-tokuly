-- What accounts of other servers took back (`Undo`, `Delete`) and might still arrive (`tokuly_federation::taken_back`).
CREATE TABLE federation_taken_back (
    -- SHA-256 of the account's ID, a line break and the ID of what it took back: enough to know it again, and it
    -- tells nobody what it was.
    digest        bytea       PRIMARY KEY,
    taken_back_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX federation_taken_back_at ON federation_taken_back (taken_back_at);

-- The `Block` itself, for an `Undo` that names it by its ID alone. Null: from before this, or its server gave it none.
ALTER TABLE federation_blocked_by ADD COLUMN activity_id text;
