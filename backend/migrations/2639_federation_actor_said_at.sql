-- When the server of an account said what is kept of it (`published` of its `Update`), by that server's own clock: one
-- said earlier that arrives later is not taken. Null: it did not say, or the account was only read from its server.
ALTER TABLE federation_remote_actors ADD COLUMN said_at timestamptz;
