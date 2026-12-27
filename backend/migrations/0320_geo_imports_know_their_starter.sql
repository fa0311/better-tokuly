-- An import remembers what started it: a token reaches only the imports its own access started, and the person sees
-- which application brought each one in. Every import so far was started in a session.
ALTER TABLE geo_imports
    -- `ApiToken::id`: a personal token, or the person's authorization of an application. NULL: the person's own session.
    ADD COLUMN access_id   uuid,
    -- What the person knows that access by (`ApiToken::name`), kept because the import may outlive it.
    ADD COLUMN access_name text NOT NULL DEFAULT '',
    -- The application, NULL for a token.
    ADD COLUMN app_id      uuid;
