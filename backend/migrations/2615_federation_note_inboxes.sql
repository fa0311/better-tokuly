-- The servers a published note went to, each by the inbox it was sent to: they hold the note until its deletion was
-- delivered there or given up on, whether or not anyone there still follows its author. A row is written before the
-- first attempt goes out. Of what was sent before this table, 2616 brings along what the delivery log still knows.
CREATE TABLE federation_note_inboxes (
    note_id uuid NOT NULL REFERENCES federation_notes (note_id) ON DELETE CASCADE,
    inbox   text NOT NULL,
    PRIMARY KEY (note_id, inbox)
);
