-- How far the texts written before their table had cards of links are gone through (`tokuly_media::text_links::walk`).
CREATE TABLE media_text_walks (
    table_name text PRIMARY KEY,
    -- The last text that was read; they are read in the order of their IDs.
    last_id    uuid NOT NULL,
    -- Set once all were read.
    done_at    timestamptz
);
