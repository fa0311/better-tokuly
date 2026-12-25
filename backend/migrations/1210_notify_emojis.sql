-- The custom emoji of another server that an entry's title and body name as
-- `:name:`: each name with the address its picture is served at here. An edit
-- brings those of the new body along.
ALTER TABLE notifications ADD COLUMN emojis jsonb NOT NULL DEFAULT '{}';
ALTER TABLE notify_edits ADD COLUMN emojis jsonb NOT NULL DEFAULT '{}';
