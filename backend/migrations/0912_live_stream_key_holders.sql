-- Which API credentials know a stream's present key: it is replaced when the access of one of them ends. A new key
-- clears a stream's rows. (Sessions are not listed: a person may always see their own key.)
CREATE TABLE live_stream_key_holders (
    stream_id uuid        NOT NULL REFERENCES live_streams (id) ON DELETE CASCADE,
    -- `ApiToken::id`: a personal or bot token, or a person's authorization of an application.
    access_id uuid        NOT NULL,
    given_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (stream_id, access_id)
);
