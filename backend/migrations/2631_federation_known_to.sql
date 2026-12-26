-- Where an account is known: each inbox something signed by it was queued for, and each inbox of an account that
-- asked to follow it, blocked it, or answered, liked or boosted a note of it or voted in a poll of it. Whoever is
-- behind such an inbox has read the actor, and with it the key. A replaced key, a suspension and the farewell go
-- to all of them, also when nothing else of the account points there any more (a follow that ended before a note
-- went out). A row goes when the farewell was taken there, and with the account's federation
-- (`federation_accounts`).
CREATE TABLE federation_known_to (
    -- As `federation_deliveries` has it: writing a row asks for no lock on the account's row here, which a key
    -- handover holds. So the rows of an account whose federation is purged are deleted with it by the code.
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- The address as it was written to or heard from: the inbox accounts there share, or an account's own where
    -- they share none. It is an address and nothing more: no account stored here is found by it, and it stays as
    -- it is when that account's address changes or the account is no longer stored. Where the accounts that
    -- still have to do with this one are now is read from them when they are told (`known_to::inboxes`).
    inbox   text NOT NULL,
    PRIMARY KEY (user_id, inbox)
);

-- Since when the account federates: set when its federation is turned on again. A block of it and what was done to
-- its notes stay stored when it is turned off, and say where it is known only if they are newer than this
-- (`known_to::inboxes`): what is older went with the farewell. Accounts from before this column count everything.
ALTER TABLE federation_accounts ADD COLUMN federates_since timestamptz NOT NULL DEFAULT '-infinity';
ALTER TABLE federation_accounts ALTER COLUMN federates_since SET DEFAULT now();
