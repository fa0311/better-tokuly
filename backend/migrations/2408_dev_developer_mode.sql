-- Developer mode: while a row is here, the account opens the drafts of its own
-- mini apps, on an address of its own machine included.
CREATE TABLE dev_developer_modes (
    user_id    uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    enabled_at timestamptz NOT NULL DEFAULT now()
);

-- A grant is for one copy of a mini app: the approved one, or the draft its
-- owner tries. Every grant so far was for the approved copy.
ALTER TABLE dev_mini_app_grants ADD COLUMN draft boolean NOT NULL DEFAULT false;
ALTER TABLE dev_mini_app_grants DROP CONSTRAINT dev_mini_app_grants_pkey;
ALTER TABLE dev_mini_app_grants ADD PRIMARY KEY (app_id, user_id, draft);
