-- How many notes each author has per audience, for the number on a profile and in the outbox: who looks is told the
-- sum of those they are in. One row for each combination of what the audience condition (`visibility::sees_note`) asks
-- of a note, so that the same condition picks the rows here. Kept by 0721.
CREATE TABLE note_audience_counts (
    author_id   uuid    NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    visibility  integer NOT NULL,
    circle_id   uuid,
    listed      boolean NOT NULL,
    adults_only boolean NOT NULL,
    -- Those that answer nothing, and the replies.
    notes       bigint  NOT NULL DEFAULT 0,
    replies     bigint  NOT NULL DEFAULT 0,
    CONSTRAINT note_audience_counts_key UNIQUE NULLS NOT DISTINCT (author_id, visibility, circle_id, listed, adults_only)
);
