-- Every account starts with friends seeing nothing until sharing is turned on
-- (until now only those under 18). Without a stored rule for everyone the
-- location of an adult was shared precisely, so that is written down for the
-- accounts there are: nothing changes for anybody. Accounts under 18 have
-- their rule stored already; one without is unseen, as before.
INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode)
SELECT u.id, '00000000-0000-0000-0000-000000000000', 1
FROM users u LEFT JOIN users o ON o.id = u.bot_owner_id
WHERE u.deleted_at IS NULL
  AND CASE WHEN u.bot THEN o.birthdate ELSE u.birthdate END <= current_date - interval '18 years'
ON CONFLICT (owner_id, viewer_id) DO NOTHING;
