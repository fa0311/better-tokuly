-- Who sees a story is said as for everything else, by tokuly.common.v1.Visibility: 4 friends, 9 the friends chosen for
-- it (`story_audience`, which stays as it is). Until now the second was called "close friends", which everywhere else is
-- the list kept among the friends. Nobody comes to see a story by this and nobody loses one.
ALTER TABLE stories DROP CONSTRAINT stories_audience_check;
ALTER TABLE stories ALTER COLUMN audience DROP DEFAULT;
ALTER TABLE stories RENAME COLUMN audience TO visibility;
ALTER TABLE stories ALTER COLUMN visibility TYPE integer USING CASE visibility WHEN 1 THEN 4 ELSE 9 END;
ALTER TABLE stories ALTER COLUMN visibility SET DEFAULT 4;
ALTER TABLE stories ADD CONSTRAINT stories_visibility_check CHECK (visibility IN (4, 9));

-- A story a moderator took down comes back from its copy.
UPDATE content_takedown_rows
SET data = (data - 'audience') || jsonb_build_object('visibility', CASE data ->> 'audience' WHEN '1' THEN 4 ELSE 9 END)
WHERE table_name = 'stories' AND NOT is_link AND data ? 'audience';

-- What is on its way to the other domains.
UPDATE outbox
SET data = (data - 'audience') || jsonb_build_object('visibility', CASE data ->> 'audience' WHEN '1' THEN 4 ELSE 9 END)
WHERE topic = 'notes.story.created' AND data ? 'audience';
