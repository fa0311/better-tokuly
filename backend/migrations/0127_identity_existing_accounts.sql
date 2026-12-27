-- Whether an account still exists, for whoever is about to write down an ID that was stored before: the author of a
-- message, whoever was in a thread. Content outlives its author's account and goes on holding the ID; what is written
-- anew must not name an erased person.
--
-- The answer holds until the caller's transaction ends. An erasure locks the account for itself first
-- (`Identity::erase_account`), so either it is over and the ID is not returned, or it waits, and the event that has every
-- domain take the account out comes after what is written here. (A foreign key takes the same lock, which gets in the
-- way of no other change to an account.) By ID, so that two callers never wait for each other.
CREATE FUNCTION existing_accounts(ids uuid[]) RETURNS uuid[]
    LANGUAGE sql VOLATILE PARALLEL UNSAFE
    AS $$
        SELECT COALESCE(array_agg(u.id), '{}')
        FROM (SELECT id FROM users WHERE id = ANY(ids) AND deleted_at IS NULL ORDER BY id FOR KEY SHARE) u
    $$;

-- The same for one: `account`, or NULL.
CREATE FUNCTION existing_account(account uuid) RETURNS uuid
    LANGUAGE sql VOLATILE PARALLEL UNSAFE
    AS $$ SELECT (existing_accounts(ARRAY[account]))[1] $$;
