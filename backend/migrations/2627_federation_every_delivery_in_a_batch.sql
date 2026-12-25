-- no-transaction
-- Every delivery is of a batch. Without one are those that were settled before
-- there were batches (2609), and should one still wait, it has no job either:
-- each becomes a batch of its own, named by the delivery. What still waits, or
-- has a time in `next_attempt_at` (2628 drops it), gets the job of its batch,
-- at the earliest time anything of the batch is due; what is settled or held
-- gets none.
--
-- In steps that commit by themselves, so that nobody who writes to the table
-- waits for more than one of them. One that was stopped in the middle goes on
-- where it was: what a step has done has a batch and nothing in the column.
DO $$
DECLARE
    step uuid[];
    batches uuid[];
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        SELECT array_agg(id ORDER BY id), array_agg(DISTINCT COALESCE(batch, id)) INTO step, batches FROM (
            SELECT id, batch FROM federation_deliveries
            WHERE id > last
              AND (batch IS NULL OR (next_attempt_at IS NOT NULL AND status IN ('pending', 'retrying')))
            ORDER BY id LIMIT 200 FOR UPDATE) AS found;
        EXIT WHEN step IS NULL;
        PERFORM enqueue_jobs(
            'federation.deliver',
            ARRAY[jsonb_build_object('batch', COALESCE(batch, id))],
            ARRAY['federation.deliver:' || COALESCE(batch, id)],
            min(COALESCE(next_attempt_at, retry_at, now())),
            12
        ) FROM federation_deliveries
        WHERE (id = ANY (step) OR batch = ANY (batches)) AND status IN ('pending', 'retrying')
        GROUP BY COALESCE(batch, id);
        UPDATE federation_deliveries SET
            batch = COALESCE(batch, id),
            retry_at = CASE WHEN next_attempt_at IS NULL THEN retry_at WHEN status = 'retrying' THEN next_attempt_at END,
            next_attempt_at = NULL
        WHERE id = ANY (step)
           OR (batch = ANY (batches) AND next_attempt_at IS NOT NULL AND status IN ('pending', 'retrying'));
        COMMIT;
        last := step[cardinality(step)];
    END LOOP;
END $$;
