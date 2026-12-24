-- The end of a vlog's 24 hours is announced by a job queued with the vlog, so
-- that it leaves the maps that are open. Those posted before this get theirs here.
SELECT enqueue_jobs(
    'moments.vlog.expire',
    ARRAY[jsonb_build_object('vlog_id', id)],
    ARRAY['moments.vlog.expire:' || id],
    posted_at + interval '24 hours',
    12
)
FROM moment_vlogs
WHERE deleted_at IS NULL AND posted_at > now() - interval '24 hours';
