-- Accounts of other servers that voted in a poll of a note here (`tokuly_notes::polls`). As private as `note_poll_votes`,
-- and kept for one reason: each counts once. A row goes when the poll ends, and before that with the note or the account.
CREATE TABLE note_poll_remote_votes (
    note_id   uuid      NOT NULL REFERENCES note_polls (note_id) ON DELETE CASCADE,
    -- The account's ActivityPub ID.
    actor_uri text      NOT NULL,
    -- Its picks so far: they arrive one at a time.
    choices   integer[] NOT NULL,
    PRIMARY KEY (note_id, actor_uri)
);

CREATE INDEX note_poll_remote_votes_actor ON note_poll_remote_votes (actor_uri);
