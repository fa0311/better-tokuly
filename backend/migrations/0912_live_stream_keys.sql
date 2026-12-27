-- A stream has a key per access: the person's own, and one for each credential that was given one. A key ends with the
-- access it belongs to, and nobody else's changes for it.
CREATE TABLE live_stream_keys (
    id        uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    stream_id uuid        NOT NULL REFERENCES live_streams (id) ON DELETE CASCADE,
    -- `ApiToken::id`: a personal or bot token, or a person's authorization of an application. NULL: the person's own.
    access_id uuid,
    -- What the person knows that access by (`ApiToken::name`), kept because it may be gone when they are told.
    name      text        NOT NULL DEFAULT '',
    -- The application, NULL for a token.
    app_id    uuid,
    sealed    bytea       NOT NULL,
    hash      text        NOT NULL,
    made_at   timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT live_stream_keys_one_per_access UNIQUE NULLS NOT DISTINCT (stream_id, access_id)
);
CREATE INDEX live_stream_keys_access ON live_stream_keys (access_id) WHERE access_id IS NOT NULL;

-- Until now a stream had one key, and only a session could read it: it is the person's own. One that is over needs none.
INSERT INTO live_stream_keys (stream_id, sealed, hash, made_at)
SELECT id, stream_key_sealed, stream_key_hash, key_rotated_at FROM live_streams WHERE status <> 3 AND deleted_at IS NULL;
ALTER TABLE live_streams DROP COLUMN stream_key_sealed, DROP COLUMN stream_key_hash, DROP COLUMN key_rotated_at;

-- The connections the media server was told to let in, each with the key it came with. As long as one is here, no other
-- key opens the stream.
CREATE TABLE live_publishers (
    stream_id  uuid        NOT NULL REFERENCES live_streams (id) ON DELETE CASCADE,
    -- The media server's ID of the connection.
    connection text        NOT NULL,
    protocol   text        NOT NULL,
    -- `live_stream_keys.id`. Without a reference: whoever came with a key that ended is to be disconnected.
    key_id     uuid        NOT NULL,
    let_in_at  timestamptz NOT NULL DEFAULT now(),
    -- When it was first seen publishing.
    seen_at    timestamptz,
    -- When the media server disconnected it, because its key had ended.
    sent_away_at timestamptz,
    PRIMARY KEY (stream_id, connection)
);
CREATE INDEX live_publishers_key ON live_publishers (key_id);
