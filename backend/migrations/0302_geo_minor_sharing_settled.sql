-- A minor (no birthdate counts as one) for whom no default for everyone is
-- stored is unseen by friends: the server decides so when it reads. Until now
-- "no row" also meant "shares precisely", so who already shared or set rules
-- of their own gets that written down. Whoever has neither is left out here:
-- the server stores their default (`Geo::settle_age_default`), because it
-- alone sees the live states in Valkey of people who keep no history.
--
-- What only a reporting device leaves behind counts as sharing; imported
-- cells and check-ins do not.
INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode)
SELECT u.id, '00000000-0000-0000-0000-000000000000', 1
FROM users u LEFT JOIN users o ON o.id = u.bot_owner_id
WHERE u.deleted_at IS NULL
  -- A day of margin for time zones.
  AND (CASE WHEN u.bot THEN o.birthdate ELSE u.birthdate END <= current_date - 1 - interval '18 years') IS NOT TRUE
  AND (EXISTS (SELECT 1 FROM geo_cells c WHERE c.user_id = u.id AND c.res = 9 AND c.import_id IS NULL)
    OR EXISTS (SELECT 1 FROM geo_visits v WHERE v.user_id = u.id AND NOT v.check_in)
    OR EXISTS (SELECT 1 FROM geo_nights n WHERE n.user_id = u.id)
    OR EXISTS (SELECT 1 FROM geo_activity_hours h WHERE h.user_id = u.id)
    OR EXISTS (SELECT 1 FROM geo_gathering_members m WHERE m.user_id = u.id)
    OR EXISTS (SELECT 1 FROM geo_ghost_rules r WHERE r.owner_id = u.id))
ON CONFLICT (owner_id, viewer_id) DO NOTHING;
