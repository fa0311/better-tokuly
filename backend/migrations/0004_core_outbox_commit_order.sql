-- The outbox in the order its transactions commit. The `seq` and the `id` a
-- row is inserted with say when it was written, and two transactions may
-- commit the other way round. So a row gets both again while its transaction
-- commits, one transaction at a time: the lock is taken by the first deferred
-- trigger and is let go once the commit is visible, so whoever takes a number
-- after it commits after it.
--
-- Nothing waits for the lock while it holds up anyone else: at this point a
-- transaction has all the row locks it will ever take. It costs no
-- concurrency that was there: `outbox_notify` already makes PostgreSQL commit
-- these transactions one at a time (NOTIFY takes a lock of the whole server
-- for the commit).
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
