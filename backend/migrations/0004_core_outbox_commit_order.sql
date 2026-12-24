-- The outbox in the order its transactions commit. The `seq` and the `id` a
-- row is inserted with say when it was written, and two transactions may
-- commit the other way round. So a row gets both again while its transaction
-- commits, one transaction at a time: the lock is taken by the first deferred
-- trigger and is let go once the commit is visible, so whoever takes a number
-- after it commits after it.
--
-- Whoever holds the lock waits for nobody but the disk: at this point a
-- transaction has all the row locks it will ever take. That holds as long as
-- no other deferred trigger or constraint takes a lock (a deferred foreign key
-- does): its transaction could wait, holding this one, for a row of another
-- that waits for this one. The schema has none, and a test keeps it so
-- (`server/tests/server/outbox_relay.rs`).
--
-- The trigger costs no concurrency that was there: `outbox_notify` already
-- makes PostgreSQL commit these transactions one at a time (NOTIFY takes a
-- lock of the whole server until the commit is on the disk).
--
-- Writers of the release before get the same: the trigger is the table's.

CREATE FUNCTION outbox_order() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM pg_advisory_xact_lock(hashtextextended('core:outbox-order', 0));
    UPDATE outbox SET seq = nextval('outbox_seq_seq'), id = uuidv7() WHERE id = NEW.id;
    RETURN NULL;
END
$$;

CREATE CONSTRAINT TRIGGER outbox_order
    AFTER INSERT ON outbox
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW
EXECUTE FUNCTION outbox_order();
