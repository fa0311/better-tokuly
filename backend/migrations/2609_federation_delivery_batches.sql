-- Deliveries to other servers are made by jobs of up to 100, queued in the
-- transaction that stores them (`federation.deliver`, keyed by the batch;
-- docs/domains/federation.md). The table no longer says what is to be done
-- next, only what was: `retry_at` is when an inbox may be tried again.
ALTER TABLE federation_deliveries
    ADD COLUMN batch uuid,
    ADD COLUMN retry_at timestamptz;
COMMENT ON COLUMN federation_deliveries.batch IS 'Deliveries with one batch share a job at a time; NULL for what was settled before there were batches.';
COMMENT ON COLUMN federation_deliveries.retry_at IS 'A delivery that failed is not tried again before; NULL otherwise.';

-- `next_attempt_at` is where the release before put it, for a sweep to find.
-- Its instances still do while an upgrade is rolled out, so whatever is put
-- there becomes a job instead, of a batch named by the delivery, and their
-- sweep finds nothing. In the release after the one that ships this, the
-- trigger, its function, the column and its index go, and `batch` becomes NOT
-- NULL; so does the alias `delivery_id` in the job's payload.
CREATE FUNCTION federation_delivery_to_job() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.batch := COALESCE(NEW.batch, NEW.id);
    PERFORM enqueue_jobs(
        'federation.deliver',
        ARRAY[jsonb_build_object('batch', NEW.batch)],
        ARRAY['federation.deliver:' || NEW.batch],
        NEW.next_attempt_at,
        12
    );
    NEW.retry_at := CASE WHEN NEW.status = 'retrying' THEN NEW.next_attempt_at END;
    NEW.next_attempt_at := NULL;
    RETURN NEW;
END $$;

CREATE TRIGGER federation_delivery_to_job BEFORE INSERT OR UPDATE OF next_attempt_at ON federation_deliveries
    FOR EACH ROW WHEN (NEW.next_attempt_at IS NOT NULL) EXECUTE FUNCTION federation_delivery_to_job();

-- What waits now is carried over the same way. That sweep moved the time of
-- what it had queued on the bus a few minutes ahead; the bus is carried over too.
UPDATE federation_deliveries SET next_attempt_at = COALESCE(next_attempt_at, now()) WHERE status IN ('pending', 'retrying');
