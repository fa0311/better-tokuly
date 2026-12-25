-- The other accounts the owner of an account here says are theirs too (`alsoKnownAs` of its actor document): one of
-- them may name this account as where it moved to.
CREATE TABLE federation_account_aliases (
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    actor_uri  text NOT NULL,
    -- `@name@host` when it was named.
    address    text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, actor_uri)
);
-- The last follower here (by user ID) that was taken along to where the account moved (`federation.carry_followers`).
-- NULL: none yet.
ALTER TABLE federation_accounts ADD COLUMN carried_to uuid;
