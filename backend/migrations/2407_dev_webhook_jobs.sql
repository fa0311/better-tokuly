-- The next attempt at a webhook delivery is a job in the queue
-- (`dev.webhook.deliver`, keyed by the delivery), queued in the transaction
-- that decides on it. The table no longer says what is to be done, only what
-- was: `retry_at` is when that job runs, for the delivery log.
ALTER TABLE dev_webhook_deliveries ADD COLUMN retry_at timestamptz;
COMMENT ON COLUMN dev_webhook_deliveries.retry_at IS 'When a delivery that failed is tried again (its job runs then); NULL otherwise.';

-- `next_attempt_at` is where the release before put it, for a sweep to find.
-- Its instances still do while an upgrade is rolled out, so whatever is put
-- there becomes the job instead, and their sweep finds nothing. In the release
-- after the one that ships this, the trigger, its function, the column and its
-- index go.
CREATE FUNCTION dev_webhook_delivery_to_job() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    PERFORM graphile_worker.add_job(
        'dev.webhook.deliver',
        payload := json_build_object('delivery_id', NEW.id),
        run_at := NEW.next_attempt_at,
        max_attempts := 12,
        job_key := 'dev.webhook.deliver:' || NEW.id
    );
    NEW.retry_at := CASE WHEN NEW.status = 'retrying' THEN NEW.next_attempt_at END;
    NEW.next_attempt_at := NULL;
    RETURN NEW;
END $$;

CREATE TRIGGER dev_webhook_delivery_to_job BEFORE INSERT OR UPDATE OF next_attempt_at ON dev_webhook_deliveries
    FOR EACH ROW WHEN (NEW.next_attempt_at IS NOT NULL) EXECUTE FUNCTION dev_webhook_delivery_to_job();

-- What waits now is carried over the same way.
UPDATE dev_webhook_deliveries SET next_attempt_at = next_attempt_at WHERE next_attempt_at IS NOT NULL;
