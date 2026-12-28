-- An overlay has an address per access: the person's own, and one for each credential that was given one. An address ends
-- with the access it belongs to, and nobody else's changes for it.
CREATE TABLE live_overlay_addresses (
    id         uuid        PRIMARY KEY DEFAULT uuidv7(),
    overlay_id uuid        NOT NULL REFERENCES live_overlays (id) ON DELETE CASCADE,
    -- `ApiToken::id`: a personal or bot token, or a person's authorization of an application. NULL: the person's own.
    access_id  uuid,
    -- The token in the address: hashed for lookups, encrypted to show the address again.
    hash       text        NOT NULL UNIQUE,
    sealed     bytea       NOT NULL,
    -- Name of its realtime topic (`overlay:<topic_key>`): derived from the token with a key, so the token itself never
    -- becomes a topic name (those travel through the bus and into logs).
    topic_key  text        NOT NULL UNIQUE,
    CONSTRAINT live_overlay_addresses_one_per_access UNIQUE NULLS NOT DISTINCT (overlay_id, access_id)
);
CREATE INDEX live_overlay_addresses_access ON live_overlay_addresses (access_id) WHERE access_id IS NOT NULL;

-- Until now an overlay had one address, and only a session could read it: it is the person's own, and stays the same.
INSERT INTO live_overlay_addresses (overlay_id, hash, sealed, topic_key)
SELECT id, token_hash, token_sealed, topic_key FROM live_overlays ORDER BY id;
ALTER TABLE live_overlays DROP COLUMN token_hash, DROP COLUMN token_sealed, DROP COLUMN topic_key;
