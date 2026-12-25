-- Polls of notes here on other servers (`tokuly_federation::polls`).
ALTER TABLE federation_notes
    -- When the poll's new counts go out: votes until then are told together. NULL while there are none to tell.
    ADD COLUMN counts_due_at timestamptz,
    -- The newest `Update` of the note: an older one that is still on its way is not sent any more.
    ADD COLUMN newest_update text;

-- The server is known to hold the note only because somebody there voted. Its inbox can be one person's own, so the
-- author's data export leaves it out.
ALTER TABLE federation_note_inboxes ADD COLUMN by_vote boolean NOT NULL DEFAULT false;

CREATE INDEX federation_note_inboxes_by_vote ON federation_note_inboxes (inbox) WHERE by_vote;
