-- The next attempt at a delivery is only the job of its batch: the column where
-- it was before there were jobs goes, with the trigger that made jobs of it
-- (2609) and its index `federation_deliveries_due`. 2627 carried over what it held.
DROP TRIGGER federation_delivery_to_job ON federation_deliveries;
DROP FUNCTION federation_delivery_to_job();
ALTER TABLE federation_deliveries
    DROP COLUMN next_attempt_at,
    ADD CONSTRAINT federation_deliveries_batch_not_null NOT NULL batch NOT VALID;
COMMENT ON COLUMN federation_deliveries.batch IS 'Deliveries with one batch share a job at a time.';
