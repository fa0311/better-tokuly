-- Queueing jobs without NOTIFY (docs/develop/backend/jobs.md, "The queue").
--
-- graphile_worker.add_jobs sends a notification, and PostgreSQL lets only one
-- transaction of the whole server that did commit at a time: it holds a lock
-- from before the commit is written to disk until after
-- (PreCommit_Notify in async.c). Every change of a domain that queues a job
-- would wait in that line, so the workers look for jobs instead of being told.

-- What a look for the jobs of one kind reads, in the order they are done: the
-- library's own indexes have no kind, and step over every due job of the others.
CREATE INDEX jobs_by_kind ON graphile_worker._private_jobs (task_id, priority, run_at) WHERE is_available = true;

-- Queues jobs of one kind; the same as graphile_worker.add_jobs, which a change
-- of the library's schema is compared with, but for the notification.
-- keys[i] is the whole key (`<kind>:<key>`) of payloads[i], or NULL; no key
-- twice. A job that waits under a key is replaced, one that is being done is
-- followed: it is retired, which means that it is not tried again.
CREATE FUNCTION enqueue_jobs(kind text, payloads jsonb[], keys text[], due timestamptz, tries integer) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
    task integer;
    wanted text[] := array_remove(keys, NULL);
    queued bigint;
BEGIN
    SELECT id INTO task FROM graphile_worker._private_tasks WHERE identifier = kind;
    IF task IS NULL THEN
        INSERT INTO graphile_worker._private_tasks (identifier) VALUES (kind) ON CONFLICT DO NOTHING;
        SELECT id INTO STRICT task FROM graphile_worker._private_tasks WHERE identifier = kind;
    END IF;

    IF cardinality(wanted) > 0 THEN
        -- One at a time under a key, in the library's own way: it queues the timers.
        PERFORM pg_advisory_xact_lock(lock) FROM (SELECT DISTINCT hashtext(k) AS lock FROM unnest(wanted) AS k ORDER BY 1) AS sorted;
        -- A worker may be taking the job right now: the next statement has to see it.
        PERFORM 1 FROM graphile_worker._private_jobs j WHERE j.key = ANY (wanted) ORDER BY j.id FOR UPDATE;
        WITH retired AS (
            UPDATE graphile_worker._private_jobs j
            SET key = NULL, attempts = j.max_attempts, updated_at = now()
            WHERE j.key = ANY (wanted) AND j.is_available IS NOT TRUE
            RETURNING j.id)
        INSERT INTO graphile_worker._private_job_retirements (id) SELECT id FROM retired ON CONFLICT DO NOTHING;
    END IF;

    INSERT INTO graphile_worker._private_jobs AS j (task_id, payload, run_at, max_attempts, key)
    SELECT task, new.payload::json, COALESCE(due, now()), tries, new.key
    FROM unnest(payloads, keys) AS new (payload, key)
    ON CONFLICT (key) DO UPDATE SET
        job_queue_id = NULL, task_id = excluded.task_id, payload = excluded.payload, run_at = excluded.run_at,
        max_attempts = excluded.max_attempts, priority = excluded.priority, flags = NULL,
        revision = j.revision + 1, attempts = 0, last_error = NULL, updated_at = now()
    WHERE j.locked_at IS NULL;
    GET DIAGNOSTICS queued = ROW_COUNT;
    IF queued <> cardinality(payloads) THEN
        RAISE EXCEPTION 'only % of % jobs of kind % could be queued', queued, cardinality(payloads), kind;
    END IF;
END;
$$;

-- Read at every start (tokuly_core::db::check_enqueue_jobs): a library that
-- brought another schema needs this function compared and written again, with
-- the new number.
COMMENT ON FUNCTION enqueue_jobs IS 'Writes to the schema of graphile_worker as its migration 22 left it.';
