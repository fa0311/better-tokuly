-- The indexer no longer leaves anything out for its owner's age. What it left
-- out before (1501, 1503) is still in this table: it is written to the index
-- again. A bot counted by its owner's birthdate.
UPDATE search_documents AS d
SET generation = d.generation + 1, queued_at = now()
FROM users AS u
LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
WHERE u.id = d.owner_id
  AND d.doc IS NOT NULL
  AND d.kind <> 'user'
  AND (CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END <= current_date - interval '18 years') IS NOT TRUE;

-- An account's own document lost its long bio and its tags (1502). Search
-- builds it again from the profile, which kept them, on this event.
INSERT INTO outbox (topic, key, actor_id, data)
SELECT 'identity.user.privacy_changed', u.id, u.id, jsonb_build_object('user_id', u.id)
FROM users AS u
LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
JOIN search_documents AS d ON d.kind = 'user' AND d.doc_id = u.id AND d.doc IS NOT NULL
WHERE u.deleted_at IS NULL
  AND (CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END <= current_date - interval '16 years') IS NOT TRUE;
