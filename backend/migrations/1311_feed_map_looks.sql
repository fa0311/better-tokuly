-- When somebody last looked at the live map, so that what came since can be
-- marked on it: one row per person, whichever device they look on.
CREATE TABLE map_looks (
    user_id   uuid        PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    -- What began after this is new to them...
    since     timestamptz NOT NULL DEFAULT now(),
    -- ...and it moves here once they were away for a while.
    looked_at timestamptz NOT NULL DEFAULT now()
);
