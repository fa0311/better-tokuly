-- no-transaction
-- An inbox can hold several publications of a note (2642): the key of 2645.
CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS federation_note_inboxes_publication
    ON federation_note_inboxes (note_id, generation, inbox);
