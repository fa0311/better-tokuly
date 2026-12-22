-- The public profile fields of an account that may open nothing to everyone
-- (under 16, or no birthdate: `tokuly_identity::age::Everyone`) reach its
-- followers only and stay out of search. An account's own document (`user`)
-- written before that rule still holds its long bio and its tags, and nothing
-- writes it again until the account changes: they are taken out here, as
-- `tokuly_identity::extras::search_terms` leaves them out from now on. The
-- document keeps the short bio and is still found by name. A bot counts by
-- its owner's birthdate. Nothing the account entered is touched: the profile
-- tables stay, and the document is derived from them.
WITH limited AS (
    SELECT u.id,
           -- As `text::clean` stores it: no highlight markers, one line.
           btrim(regexp_replace(translate(u.bio, U&'\E000\E001', ''), '[[:space:][:cntrl:]]+', ' ', 'g')) AS bio
    FROM users AS u
    LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
    WHERE COALESCE(CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END + interval '16 years' > current_date, true)
)
UPDATE search_documents AS d
SET doc = d.doc || jsonb_build_object('text', l.bio, 'tags', '[]'::jsonb),
    generation = d.generation + 1, queued_at = now(), updated_at = now()
FROM limited AS l
WHERE d.kind = 'user'
  AND d.doc_id = l.id
  AND d.doc IS NOT NULL
  AND (d.doc -> 'tags' IS DISTINCT FROM '[]'::jsonb OR d.doc ->> 'text' IS DISTINCT FROM l.bio);
