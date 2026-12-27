-- no-transaction
-- What was sent of a note, and to which inbox: asked before each delivery about it, and once it is published.
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_deliveries_note ON federation_deliveries (user_id, note_id, inbox)
    WHERE note_id IS NOT NULL;
