-- Polls, whatever they stand in (crates/polls/src/lib.rs). `id` is the ID of the thing a poll belongs to: a message's
-- poll has the message's. That thing's domain deletes its poll with it.
CREATE TABLE polls (
    id          uuid PRIMARY KEY,
    -- The choices in order, and the votes each has.
    choices     text[]      NOT NULL,
    votes       bigint[]    NOT NULL,
    multiple    boolean     NOT NULL,
    ends_at     timestamptz NOT NULL,
    -- Ended by hand before that.
    closed_at   timestamptz,
    voter_count bigint      NOT NULL DEFAULT 0,
    -- Grows with every change: which of two states is the later one.
    revision    integer     NOT NULL DEFAULT 0,
    created_at  timestamptz NOT NULL DEFAULT now(),
    CHECK (cardinality(choices) >= 2 AND cardinality(votes) = cardinality(choices))
);

-- Who voted for what: shown to nobody but the voter, and kept so that they can change it. `choices` are indexes into
-- `polls.choices`, from 0.
CREATE TABLE poll_votes (
    poll_id  uuid        NOT NULL REFERENCES polls (id) ON DELETE CASCADE,
    user_id  uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    choices  integer[]   NOT NULL CHECK (cardinality(choices) > 0),
    voted_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (poll_id, user_id)
);

CREATE INDEX poll_votes_user ON poll_votes (user_id);
