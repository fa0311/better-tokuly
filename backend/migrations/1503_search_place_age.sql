-- A place tells where its owner goes: the indexer leaves out the places of
-- owners under 18 or without a birthdate (`tokuly_social::reach`), not only
-- of those under 16 (1501). Places written to the index before that rule are
-- made pending, so the indexer takes them out; the documents themselves and
-- the places stay as they are. A bot counts by its owner's birthdate.
UPDATE search_documents AS d
SET generation = d.generation + 1, queued_at = now()
FROM users AS u
LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
WHERE u.id = d.owner_id
  AND d.doc IS NOT NULL
  AND d.kind = 'place'
  AND (CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END <= current_date - interval '18 years') IS NOT TRUE;
