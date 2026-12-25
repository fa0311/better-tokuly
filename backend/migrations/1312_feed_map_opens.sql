-- What somebody opened on the live map since they last looked at it before this
-- visit, so that it is new to them on none of their devices any more. What was
-- opened earlier is new to them no more anyway (map_looks.since).
CREATE TABLE map_opens (
    user_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- The clients' name for the thing (`activity:<id>`, `room:<id>:<user>`): not
    -- everything on the map has a row of its own.
    thing     text        NOT NULL,
    opened_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, thing)
);

-- Retention sweep.
CREATE INDEX map_opens_age ON map_opens (opened_at);
