-- The next attempt at a webhook delivery is only its job: `next_attempt_at`,
-- which 2407 turned into jobs for the release before it, goes with its trigger.
-- A delivery that still waits there gets its job first, as the trigger made it.
SELECT enqueue_jobs(
    'dev.webhook.deliver',
    ARRAY[jsonb_build_object('delivery_id', id)],
    ARRAY['dev.webhook.deliver:' || id],
    next_attempt_at,
    12
) FROM dev_webhook_deliveries WHERE next_attempt_at IS NOT NULL AND status IN ('pending', 'retrying');

UPDATE dev_webhook_deliveries SET retry_at = next_attempt_at
WHERE next_attempt_at IS NOT NULL AND status = 'retrying';

-- After that, because it keeps everybody off the table.
DROP TRIGGER dev_webhook_delivery_to_job ON dev_webhook_deliveries;
DROP FUNCTION dev_webhook_delivery_to_job();
-- Its index `dev_webhook_deliveries_due` goes with it.
ALTER TABLE dev_webhook_deliveries DROP COLUMN next_attempt_at;
