-- The group chat a watch party was started from (chat_conversations.id of the
-- chat domain, so no foreign key): its page shows the party while it runs. NULL
-- for a party of no group, and for those started before this was kept.
ALTER TABLE watch_parties ADD COLUMN group_id uuid;
