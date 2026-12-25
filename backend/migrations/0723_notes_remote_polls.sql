-- Polls of posts from other servers (`tokuly_notes::remote_polls`): the choices, and the counts as their
-- server last told them.
CREATE TABLE note_remote_polls (
    note_id     uuid PRIMARY KEY REFERENCES note_remote_notes (id) ON DELETE CASCADE,
    -- The choices as their server writes them: a vote names one of these, letter for letter.
    names       text[]      NOT NULL,
    -- The same as they are shown, and the votes each has.
    choices     text[]      NOT NULL,
    votes       bigint[]    NOT NULL,
    multiple    boolean     NOT NULL,
    -- People who voted; null when their server does not say (Misskey).
    voter_count bigint,
    -- When it ends; null for a poll without an end.
    ends_at     timestamptz,
    -- Its server says that it is over.
    closed      boolean     NOT NULL DEFAULT false,
    -- When its server last told the counts; null while it keeps them back.
    counted_at  timestamptz,
    -- The custom emoji its choices name: `[{ name, url }]`.
    emojis      jsonb       NOT NULL DEFAULT '[]',
    -- When the voters here are to be told that it ended, and when they were.
    tell_at     timestamptz,
    told_at     timestamptz,
    CHECK (cardinality(names) = cardinality(choices) AND cardinality(votes) = cardinality(choices))
);

CREATE INDEX note_remote_polls_untold ON note_remote_polls (tell_at) WHERE told_at IS NULL;

-- Who here voted for what: as private as `note_poll_votes`, and kept for the same two reasons.
CREATE TABLE note_remote_poll_votes (
    note_id     uuid        NOT NULL REFERENCES note_remote_polls (note_id) ON DELETE CASCADE,
    user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- What its deliveries call it: they outlive a vote whose poll asks something else now.
    id          uuid        NOT NULL UNIQUE,
    choices     integer[]   NOT NULL,
    -- It was added to the counts here, and their server has not told newer ones since.
    added       boolean     NOT NULL DEFAULT true,
    -- It did not reach their server.
    undelivered boolean     NOT NULL DEFAULT false,
    voted_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (note_id, user_id)
);

CREATE INDEX note_remote_poll_votes_user ON note_remote_poll_votes (user_id);

-- It has a poll that is not shown here (more or longer choices than are taken): clients link to `url`.
ALTER TABLE note_remote_notes ADD COLUMN poll_elsewhere boolean NOT NULL DEFAULT false;
