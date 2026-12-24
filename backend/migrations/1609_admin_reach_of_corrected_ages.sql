-- Accounts a moderator found to be on the other side of 18 before a correction ended what may not stand
-- (`identity.user.reach_narrowed`): the domains are told now, once. After 1608, which fills `birthdate_changes` with
-- the corrections made from the console. The ages are read again where the event is handled.
WITH corrected AS (
    SELECT u.id,
           CASE WHEN u.birthdate <= current_date - interval '18 years' THEN 'account' ELSE 'others' END AS begun_by
    FROM users u
    WHERE u.deleted_at IS NULL AND u.birthdate IS NOT NULL AND EXISTS (
        SELECT 1 FROM birthdate_changes c
        WHERE c.user_id = u.id AND c.previous IS NOT NULL AND c.origin IN ('moderator', 'request')
          AND CASE WHEN u.birthdate <= current_date - interval '18 years'
              -- An adult now, who counted as a minor on a day they were an adult.
              THEN c.state = 'done'
                   AND greatest(c.birthdate + interval '18 years', u.created_at)
                       < least(c.previous + interval '18 years', c.decided_at)
              -- A minor now, who counted as an adult.
              ELSE c.state <> 'refused'
                   AND c.previous + interval '18 years' <= c.created_at
                   AND c.birthdate + interval '18 years' > c.created_at
              END
    )
)
INSERT INTO outbox (topic, key, actor_id, data)
SELECT 'identity.user.reach_narrowed', c.id, c.id, jsonb_build_object(
           'begun_by', c.begun_by,
           'account_ids', jsonb_build_array(c.id) || COALESCE(
               (SELECT jsonb_agg(b.id) FROM users b WHERE b.bot_owner_id = c.id AND b.bot AND b.deleted_at IS NULL), '[]'))
FROM corrected c;
