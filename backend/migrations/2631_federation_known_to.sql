-- The servers (`host[:port]`) an account is known to: each one it has queued something signed for, and each one whose
-- account asked to follow it, blocked it, or answered, liked or boosted a note of it or voted in a poll of it. Such a server has read the actor, and with it
-- the key. A replaced key, a suspension and the farewell go to all of them, also when nothing else of the account
-- points there any more (a follow that ended before a note went out). A row goes when that server took the farewell,
-- and with the account's federation (`federation_accounts`).
CREATE TABLE federation_known_to (
    -- As `federation_deliveries` has it: writing a row asks for no lock on the account's row here, which a key
    -- handover holds. So the rows of an account whose federation is purged are deleted with it by the code.
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    host    text NOT NULL,
    -- Where the server was reached last: the shared inbox of its accounts if one was stored then. Used when no
    -- account of it is stored any more; otherwise the server is told where its accounts say now.
    inbox   text NOT NULL,
    PRIMARY KEY (user_id, host)
);
