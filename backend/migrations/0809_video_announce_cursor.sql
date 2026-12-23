-- How far the telling of a channel's subscribers about a new video got: the
-- user ID of the last one told, the highest UUID when all are. Moved in the
-- transaction that tells a page of them, so nobody is told twice.
ALTER TABLE videos ADD COLUMN announce_cursor uuid;
