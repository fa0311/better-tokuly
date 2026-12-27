-- Of the index 2644 built.
ALTER TABLE federation_note_inboxes
    DROP CONSTRAINT federation_note_inboxes_pkey,
    ADD CONSTRAINT federation_note_inboxes_pkey PRIMARY KEY USING INDEX federation_note_inboxes_publication;
