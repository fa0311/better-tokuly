-- `users.answers_void_before` (0106) is written with a correction of a birthdate. The corrections made before it
-- are in the audit log with the date they replaced, so what an account answered while too young by that date is void
-- for good for them too. Here and not in identity's range because the log is admin's; by the default minimum age (13).
-- The end of that time: the 13th birthday (the 1st of March for the 29th of February) where the account is, or the
-- correction, whichever came first (`answers::void_from`).
UPDATE users u SET answers_void_before = GREATEST(u.answers_void_before, corrected.until)
FROM (
    SELECT a.target_user_id AS user_id,
           max(LEAST(a.created_at, birthday.day::timestamp AT TIME ZONE COALESCE(zone.name, 'UTC'))) AS until
    FROM admin_audit_log a
    JOIN users target ON target.id = a.target_user_id
    LEFT JOIN pg_timezone_names zone ON zone.name = target.time_zone
    CROSS JOIN LATERAL (SELECT (a.before ->> 'birthdate')::date AS born) replaced
    CROSS JOIN LATERAL (
        SELECT (replaced.born + interval '13 years')::date + (to_char(replaced.born, 'MMDD') = '0229')::int AS day
    ) birthday
    WHERE a.action = 'user.birthdate_changed' AND replaced.born IS NOT NULL
    GROUP BY a.target_user_id
) corrected
WHERE u.id = corrected.user_id AND u.deleted_at IS NULL AND corrected.until > u.created_at;
