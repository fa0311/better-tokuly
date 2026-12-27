-- Which of two versions of a post from another server is the newer one (`tokuly_notes::remote::Said`), by that server's
-- own clock and never shown: `updated` of the post, and `published` of the activity that brought it. Null: not said.
ALTER TABLE note_remote_notes
    ADD COLUMN said_updated_at timestamptz,
    ADD COLUMN said_sent_at    timestamptz;

UPDATE note_remote_notes SET said_updated_at = edited_at WHERE edited_at IS NOT NULL;
