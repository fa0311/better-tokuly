-- Whether a thread of a public community is found no longer depends on its
-- author's age when it was posted (2301). The communities that have such a
-- thread are gone through once more: the sweep publishes every thread as the
-- community is now.
SELECT enqueue_jobs(
    'community.sweep',
    array_agg(jsonb_build_object('community_id', community_id, 'channel_id', NULL)),
    array_agg('community.sweep:' || community_id),
    NULL,
    12
)
FROM (SELECT DISTINCT community_id FROM community_threads WHERE NOT listed) AS c
HAVING count(*) > 0;

ALTER TABLE community_threads DROP COLUMN listed;
