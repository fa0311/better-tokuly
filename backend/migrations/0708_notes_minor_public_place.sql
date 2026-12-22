-- Under 18 a note everyone may see carries no place tag (the reach policy,
-- `may_tag_place_publicly`); posting and SetNoteVisibility refuse it from now
-- on. Public notes posted before by authors who are under 18 today, or have no
-- birthdate, lose their place. A bot counts by its owner's birthdate, as
-- `tokuly_identity::age::bands_among` does.
UPDATE notes AS n
SET place_name = NULL, place_lat = NULL, place_lng = NULL, place_id = NULL
FROM users AS u
LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
WHERE u.id = n.author_id
  AND n.visibility = 1
  AND n.place_name IS NOT NULL
  AND COALESCE(CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END + interval '18 years' > current_date, true);
