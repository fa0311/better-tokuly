-- Whether an account was 18 or over on `day`, by the birthdate it has now: the rule of `is_adult` (0116), which asks
-- about today. For what was decided on one day and is carried out after it.
CREATE FUNCTION is_adult_on(account uuid, day date) RETURNS boolean
LANGUAGE sql STABLE PARALLEL SAFE AS $$
    SELECT EXISTS (
        SELECT 1 FROM users AS u
        LEFT JOIN users AS owner ON owner.id = u.bot_owner_id
        WHERE u.id = account
          AND CASE WHEN u.bot THEN owner.birthdate ELSE u.birthdate END <= day - interval '18 years'
    )
$$;
CREATE OR REPLACE FUNCTION is_adult(account uuid) RETURNS boolean
LANGUAGE sql STABLE PARALLEL SAFE AS $$ SELECT is_adult_on(account, current_date) $$;
