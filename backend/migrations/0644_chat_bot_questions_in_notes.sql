-- What Tokuly Bot took up is a message or one asking of a note: one row for each, so a question is answered
-- once, whatever it is. The note is the notes domain's, so only its ID stands here; `notes.note.deleted` takes the row away.
ALTER TABLE chat_bot_replies DROP CONSTRAINT chat_bot_replies_pkey;
ALTER TABLE chat_bot_replies
    ALTER COLUMN message_id DROP NOT NULL,
    ADD COLUMN note_id      uuid,
    -- Which asking of the note it was (`note_answers.asking`).
    ADD COLUMN note_asking  bigint,
    ADD CONSTRAINT chat_bot_replies_question CHECK (num_nonnulls(message_id, note_id) = 1
                                                    AND (note_id IS NULL) = (note_asking IS NULL)) NOT VALID;
