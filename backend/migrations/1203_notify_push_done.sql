-- Which devices a push is done with (accepted or refused for good), written in
-- the statement that records what became of it: a job that runs again does not
-- send it to them again. Kept a day longer than a push may wait for a device.
CREATE TABLE notify_push_done (
    push_id   uuid        NOT NULL,
    device_id uuid        NOT NULL,
    done_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (push_id, device_id)
);

CREATE INDEX notify_push_done_at ON notify_push_done (done_at);
