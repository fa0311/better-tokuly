-- A birthdate that can be changed after sign-up. What the limits go by stays `users.birthdate`; while a change waits
-- for a moderator that is the later (younger) of the two dates, so whatever reads it is as strict as either asks for.
ALTER TABLE users
    ADD COLUMN birthdate_on_record date,
    ADD COLUMN birthdate_asked date,
    -- Computed when read: adding them rewrites nothing.
    ADD COLUMN birthdate_oldest date
        GENERATED ALWAYS AS (LEAST(birthdate, birthdate_on_record, birthdate_asked)) VIRTUAL,
    ADD COLUMN birthdate_shown date
        GENERATED ALWAYS AS (COALESCE(birthdate_on_record, birthdate)) VIRTUAL,
    ADD CONSTRAINT users_birthdate_waiting CHECK (
        (birthdate_on_record IS NULL) = (birthdate_asked IS NULL)
        AND (birthdate_asked IS NULL OR birthdate = GREATEST(birthdate_on_record, birthdate_asked))
    );

COMMENT ON COLUMN users.birthdate IS
    'What every limit goes by. While a change waits, the later of birthdate_on_record and birthdate_asked.';
COMMENT ON COLUMN users.birthdate_on_record IS
    'While a change waits: the date that stays if it is refused. NULL: no change waits.';
COMMENT ON COLUMN users.birthdate_asked IS 'While a change waits: the date asked for. NULL: no change waits.';
COMMENT ON COLUMN users.birthdate_oldest IS
    'The earliest date in question. Somebody is a minor other minors may meet only when they are one by this date too.';
COMMENT ON COLUMN users.birthdate_shown IS
    'What is shown as the birthday: the date on record, so that nobody sees that a change waits.';

-- Who changed a birthdate, when, from what to what, and the changes that were asked for and refused. Read for a
-- moderation case about the person and in their own data export only; erased with the account.
CREATE TABLE birthdate_changes (
    id          uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- 'first' (given where there was none) and 'correction' by the person, 'request' decided by a moderator,
    -- 'moderator' (corrected by one of their own accord)
    origin      text        NOT NULL CHECK (origin IN ('first', 'correction', 'request', 'moderator')),
    state       text        NOT NULL DEFAULT 'done' CHECK (state IN ('done', 'waiting', 'refused')),
    -- NULL: there was none.
    previous    date,
    birthdate   date        NOT NULL,
    -- The person's words for a request, the moderator's note for their correction.
    reason      text        NOT NULL DEFAULT '',
    created_at  timestamptz NOT NULL DEFAULT now(),
    -- The moderator, and when; NULL for what the person did alone.
    decided_by  uuid REFERENCES users (id) ON DELETE SET NULL,
    decided_at  timestamptz,
    CHECK (state = 'done' OR origin = 'request')
);
CREATE INDEX birthdate_changes_user ON birthdate_changes (user_id, id);
CREATE UNIQUE INDEX birthdate_changes_waiting ON birthdate_changes (user_id) WHERE state = 'waiting';
