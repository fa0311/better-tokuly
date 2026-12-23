-- The job that tells the members about an announcement is queued in the
-- transaction that makes it one, and no longer looked for afterwards.
-- Announcements that are not told to the end get theirs here: the one of the
-- release before may have been lost. It goes on from the cursor.
SELECT enqueue_jobs(
    'community.announce',
    array_agg(jsonb_build_object('thread_id', id)),
    array_agg('community.announce:' || id),
    NULL,
    12
)
FROM community_threads
WHERE announced_at IS NOT NULL AND announce_done_at IS NULL
HAVING count(*) > 0;

DROP INDEX community_threads_announcing;
