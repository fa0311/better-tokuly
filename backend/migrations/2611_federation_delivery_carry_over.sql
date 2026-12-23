-- no-transaction
-- The deliveries that wait get their jobs, each at its own time: the trigger of
-- 2609 makes one of whatever is put into `next_attempt_at`. In steps that
-- commit by themselves, so that nobody who writes to the table waits for more
-- than one of them. One that was stopped in the middle goes on where it was:
-- what has a batch has its job.
--
-- The sweep of the release before moved the time of what it had queued on the
-- bus a few minutes ahead; the bus is carried over too.
DO $$
DECLARE
    step uuid[];
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        SELECT array_agg(id ORDER BY id) INTO step FROM (
            SELECT id FROM federation_deliveries
            WHERE id > last AND batch IS NULL AND status IN ('pending', 'retrying')
            ORDER BY id LIMIT 200) AS waiting;
        EXIT WHEN step IS NULL;
        UPDATE federation_deliveries SET next_attempt_at = COALESCE(next_attempt_at, now())
        WHERE id = ANY (step) AND batch IS NULL AND status IN ('pending', 'retrying');
        COMMIT;
        last := step[cardinality(step)];
    END LOOP;
END $$;
