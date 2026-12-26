-- no-transaction
-- The links that wait for their lookup (`tokuly_media::text_links::sweep`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS community_replies_link_pending ON community_replies (link_set_at)
    WHERE link_url IS NOT NULL AND link_checked_at IS NULL AND link_preview IS NULL;
