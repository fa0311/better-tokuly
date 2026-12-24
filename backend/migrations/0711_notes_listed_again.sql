-- Who may post for everyone no longer depends on the author's age. The public
-- notes of an author under 16, or without a birthdate, were left unlisted when
-- they unlocked their account (out of search, the hashtag counts and the global
-- timeline). `Notes::sync_author` lists them again with all that follows from
-- it: it runs on this event, reads again whether the account is locked, and
-- changes nothing the second time.
INSERT INTO outbox (topic, key, actor_id, data)
SELECT 'social.follow.settings_changed', a.user_id, a.user_id,
       jsonb_build_object('user_id', a.user_id, 'locked', false)
FROM note_authors AS a
WHERE NOT a.locked
  AND EXISTS (SELECT 1 FROM notes AS n WHERE n.author_id = a.user_id AND n.visibility = 1 AND NOT n.listed);
