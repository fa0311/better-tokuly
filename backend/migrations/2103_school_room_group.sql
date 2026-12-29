-- The group chat a study room was opened from (chat_conversations.id of the
-- chat domain, so no foreign key): its page shows the room while it is open. NULL
-- for a room of no group, and for those opened before this was kept.
ALTER TABLE school_rooms ADD COLUMN group_id uuid;
