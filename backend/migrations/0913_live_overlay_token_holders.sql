-- Which API credentials know a widget's present token: it is replaced when the access of one of them ends. A new token
-- clears a widget's rows. (Sessions are not listed: a person may always see their own.)
CREATE TABLE live_overlay_token_holders (
    overlay_id uuid        NOT NULL REFERENCES live_overlays (id) ON DELETE CASCADE,
    -- `ApiToken::id`: a personal or bot token, or a person's authorization of an application.
    access_id  uuid        NOT NULL,
    given_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (overlay_id, access_id)
);
