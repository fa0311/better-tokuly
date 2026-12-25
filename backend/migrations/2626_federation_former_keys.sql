-- Every key has a name of its own, the fragment of its ID: Misskey keeps a key in memory for twelve hours by that ID,
-- whatever it is told meanwhile. The keys of today keep the ID other servers know.
ALTER TABLE federation_accounts ADD COLUMN key_name text NOT NULL DEFAULT 'main-key';

-- A replaced key, for the servers that have not taken the new one: only the key a server knows can sign the `Update`
-- that tells it of another, or the farewell. It signs nothing else. Sealed like `federation_accounts.private_key`.
CREATE TABLE federation_former_keys (
    id             uuid        PRIMARY KEY DEFAULT uuidv7(),
    user_id        uuid        NOT NULL REFERENCES federation_accounts (user_id) ON DELETE CASCADE,
    key_name       text        NOT NULL,
    public_key_pem text        NOT NULL,
    private_key    bytea       NOT NULL,
    replaced_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX federation_former_keys_user ON federation_former_keys (user_id);

-- The servers (`host[:port]`) a new key is on its way to. Whatever else the account sends there waits.
CREATE TABLE federation_key_handovers (
    user_id       uuid        NOT NULL REFERENCES federation_accounts (user_id) ON DELETE CASCADE,
    host          text        NOT NULL,
    -- Where the server is told.
    inbox         text        NOT NULL,
    -- The key the server took last; NULL: the account's own.
    former_key_id uuid        REFERENCES federation_former_keys (id) ON DELETE CASCADE,
    -- Since when an `Update` or a farewell signed with it is owed.
    owed_since    timestamptz NOT NULL DEFAULT now(),
    -- The server took a key and is still storing it: nothing goes there before.
    ready_at      timestamptz,
    PRIMARY KEY (user_id, host)
);
CREATE INDEX federation_key_handovers_key ON federation_key_handovers (former_key_id);
