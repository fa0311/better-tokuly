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
    -- An inbox the server was reached at or heard from: the one its accounts share, or an account's own where they
    -- share none. One row each: a server without a shared inbox may take at one what it refuses at another (the
    -- inbox of somebody who blocked the account), and a host is not always one server. Each is told, the inbox of an
    -- account stored here at the inbox that account shares.
    inbox   text NOT NULL,
    PRIMARY KEY (user_id, host, inbox)
);
-- An account elsewhere that is no longer stored here hands what it was reached at to the inbox it shared.
CREATE INDEX federation_known_to_inbox ON federation_known_to (inbox);
