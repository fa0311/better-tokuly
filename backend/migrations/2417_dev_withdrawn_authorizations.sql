-- The authorizations people ended themselves. The consent goes when it ends; that the person ended it has to be known
-- a while longer by whoever handed something out to it (docs/domains/dev.md). Housekeeping removes the rows.
CREATE TABLE dev_withdrawn_authorizations (
    -- `dev_oauth_consents.listed_id`, which is `ApiToken::id`.
    authorization_id uuid        PRIMARY KEY,
    withdrawn_at     timestamptz NOT NULL DEFAULT now()
);
