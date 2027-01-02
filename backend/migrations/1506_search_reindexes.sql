-- Kinds whose documents are being queued for their index again, a page at a time (`tokuly_search::reindex`, the job
-- `search.reindex`). Until the job is there, a document counts as not written.
CREATE TABLE search_reindexes (
    kind       text PRIMARY KEY,
    -- The last document that was queued; null: none yet.
    after_id   uuid,
    started_at timestamptz NOT NULL DEFAULT now()
);
