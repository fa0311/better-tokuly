-- The indexer leaves out documents whose owner may not open things to
-- everyone (under 16, or no birthdate: `tokuly_identity::age::Everyone`).
-- What was written to the index before that rule is made pending, so the
-- indexer takes it out. A bot counts by its owner's birthdate, as
-- `tokuly_identity::age::bands_among` does; an account's own document
-- (`user`) is not under the rule.
UPDATE search_documents AS d
SET generation = d.generation + 1, queued_at = now()
FROM users AS u
LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
WHERE u.id = d.owner_id
  AND d.doc IS NOT NULL
  AND d.kind <> 'user'
  AND COALESCE(CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END + interval '16 years' > current_date, true);
