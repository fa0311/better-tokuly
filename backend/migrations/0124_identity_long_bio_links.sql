-- The first link of a long bio and its card (`tokuly_media::text_links`).
ALTER TABLE profile_extras
    ADD COLUMN link_url        text,
    ADD COLUMN link_preview    jsonb,
    -- When the link was looked up, whatever came of it.
    ADD COLUMN link_checked_at timestamptz,
    -- When this link was written.
    ADD COLUMN link_set_at     timestamptz NOT NULL DEFAULT now();
