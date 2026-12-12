-- The version of the terms each account last agreed to, and when (#1594). An account made before
-- versions were kept agreed to version 0, which is what a server that never raised
-- `terms_version` asks for.
ALTER TABLE users
    ADD COLUMN terms_agreed_version integer NOT NULL DEFAULT 0,
    ADD COLUMN terms_agreed_at timestamptz;
