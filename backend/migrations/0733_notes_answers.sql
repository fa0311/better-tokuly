-- What Tokuly Bot answers to a note that asked it. A part of the note, as its poll is: read by whoever may read the note,
-- and gone with it.
CREATE TABLE note_answers (
    note_id     uuid        PRIMARY KEY REFERENCES notes (id) ON DELETE CASCADE,
    -- The bot's account, whose name and picture stand over the answer.
    bot_id      uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- The words of the note that were asked with: its `edit_count` then. An answer to other words is not taken.
    version     integer     NOT NULL,
    -- 1 asked, 2 answered, 3 failed (`tokuly.notes.v1.NoteAnswerState`).
    state       smallint    NOT NULL DEFAULT 1 CHECK (state BETWEEN 1 AND 3),
    text        text        NOT NULL DEFAULT '',
    -- Notes above it were not read for the answer. Told to the author alone.
    left_out    boolean     NOT NULL DEFAULT false,
    -- Why it failed (`tokuly.notes.v1.NoteAnswerFailure`). Told to the author alone.
    failure     smallint,
    asked_at    timestamptz NOT NULL DEFAULT now(),
    answered_at timestamptz,
    CHECK ((state = 2) = (text <> '')),
    CHECK ((state = 3) = (failure IS NOT NULL))
);

-- Those nobody answered yet, to close the ones nobody will.
CREATE INDEX note_answers_asked ON note_answers (asked_at) WHERE state = 1;
CREATE INDEX note_answers_bot ON note_answers (bot_id);
