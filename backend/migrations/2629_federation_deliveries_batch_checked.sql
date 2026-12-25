-- Reads the whole table, so on its own: nobody who writes to it waits.
ALTER TABLE federation_deliveries VALIDATE CONSTRAINT federation_deliveries_batch_not_null;
