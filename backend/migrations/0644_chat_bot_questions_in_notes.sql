-- What Tokuly Bot took up is a message or a note with the words it had then: one row for each, so a question is answered
-- once, whatever it is. The note is the notes domain's, so only its ID stands here; `notes.note.deleted` takes the row away.
ALTER TABLE chat_bot_replies DROP CONSTRAINT chat_bot_replies_pkey;
ALTER TABLE chat_bot_replies
    ALTER COLUMN message_id DROP NOT NULL,
    ADD COLUMN note_id      uuid,
    -- How often the note had been edited.
    ADD COLUMN note_version integer,
    ADD CONSTRAINT chat_bot_replies_question CHECK (num_nonnulls(message_id, note_id) = 1
                                                    AND (note_id IS NULL) = (note_version IS NULL)) NOT VALID;
