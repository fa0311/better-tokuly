-- What stands on somebody's devices and has to be taken down at a time (it
-- quotes a message that disappears): one row for each place on the screen,
-- replaced with what is shown there and removed when that has no end, or once
-- the devices were told.
CREATE TABLE notify_shown (
    user_id  uuid        NOT NULL,
    shown_as text        NOT NULL,
    ends_at  timestamptz NOT NULL,
    PRIMARY KEY (user_id, shown_as)
);

CREATE INDEX notify_shown_ends_at ON notify_shown (ends_at);
