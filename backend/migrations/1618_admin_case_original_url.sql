-- A case's path is a page of this server. A post of another server has its address there beside it.
ALTER TABLE moderation_cases ADD COLUMN original_url text NOT NULL DEFAULT '';
