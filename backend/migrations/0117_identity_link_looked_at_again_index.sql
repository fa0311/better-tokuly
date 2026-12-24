-- no-transaction
-- The links to look at again soon (0116): few of them all.
CREATE INDEX CONCURRENTLY IF NOT EXISTS profile_links_look_again ON profile_links (look_again_at)
    WHERE look_again_at IS NOT NULL;
