-- Whether an account is 18 or over today, by its birthdate (a bot by its
-- owner's). False without a birthdate, for an unknown account and for a
-- visitor (NULL). The one answer behind "adults only"
-- (crates/core/src/adults_only.rs), for queries that pick many rows as well
-- as for a single question.
CREATE FUNCTION is_adult(account uuid) RETURNS boolean
LANGUAGE sql STABLE PARALLEL SAFE AS $$
    SELECT EXISTS (
        SELECT 1 FROM users AS u
        LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
        WHERE u.id = account
          AND CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END <= current_date - interval '18 years'
    )
$$;
