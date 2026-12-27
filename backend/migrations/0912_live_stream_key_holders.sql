-- Which API credentials know a stream's present key: it is replaced when the access of one of them ends. A new key
-- clears a stream's rows, and so does the stream's end. (Sessions are not listed: a person may always see their own key.)
CREATE TABLE live_stream_key_holders (
    stream_id uuid        NOT NULL REFERENCES live_streams (id) ON DELETE CASCADE,
    -- `ApiToken::id`: a personal or bot token, or a person's authorization of an application.
    access_id uuid        NOT NULL,
    -- What the person knows it by (`ApiToken::name`), kept because the application may be gone when they are told.
    name      text        NOT NULL,
    -- The application, NULL for a token.
    app_id    uuid,
    given_at  timestamptz NOT NULL DEFAULT now(),
    -- When the person was told that its access ended while the stream was on air, which keeps the key until it ends.
    told_at   timestamptz,
    PRIMARY KEY (stream_id, access_id)
);
