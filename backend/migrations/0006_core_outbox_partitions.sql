-- Commits that write events share the disk's flush. Two things made them take
-- turns, each from before its commit was written to the disk until after:
--
-- - the NOTIFY of `outbox_notify`: PostgreSQL lets only one transaction of the
--   whole server that notifies commit at a time (PreCommit_Notify in async.c).
--   It goes. The process that committed says so on the bus, and the relay looks
--   often in any case (crates/core/src/events/signal.rs, relay.rs);
-- - the one lock under which `outbox_order` numbers the rows of a transaction.
--   Now there is one per partition of the key (16), and events without a key,
--   which have no order with any other, need none.
--
-- What `seq` says from here on: of two rows of one key, or of one partition,
-- the lower one committed first, and whoever sees a row sees every lower one of
-- its partition that has not been relayed yet. Rows of two partitions get their
-- numbers from the same sequence, but two commits that overlap may get them the
-- other way round. Only one that had committed before the other began to is
-- lower in any case, and so is its ID.
--
-- Rows that wait keep their numbers, and every later one is higher. The first
-- statement waits for the transactions that have written events and lets no
-- other write until this one commits, so none is numbered under the old lock
-- next to one under the new.

-- The transaction that is writing the row; NULL once it has its number, and so
-- in every row that others can see. A column that is added with its default
-- would give that to the rows that wait.
ALTER TABLE outbox ADD COLUMN tx xid8;
ALTER TABLE outbox ALTER COLUMN tx SET DEFAULT pg_current_xact_id();
CREATE INDEX outbox_tx ON outbox (tx) WHERE tx IS NOT NULL;

DROP TRIGGER outbox_notify ON outbox;
DROP FUNCTION outbox_notify();

-- The partition of a key, as `partition` in crates/core/src/events.rs has it.
CREATE FUNCTION outbox_partition(key uuid) RETURNS integer
    LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
    RETURN get_byte(uuid_send(key), 15) % 16;

-- Runs for each row while the transaction commits; the first run does the work
-- for all of its rows. A transaction takes the locks of its partitions before
-- it numbers anything, the lowest first: two that write to the same partitions
-- wait for each other in one direction only. Taken row by row, in the order of
-- the inserts, they would deadlock.
--
-- As before, whoever holds one of these locks waits for nothing but another of
-- them and the disk: it has all the row locks it will ever take, and no other
-- trigger or constraint is deferred (`server/tests/server/outbox_relay.rs`).
--
-- Without sequential scans: a plan that a connection keeps from when the table
-- was empty would read all of it for each commit once events pile up.
CREATE OR REPLACE FUNCTION outbox_order() RETURNS trigger
    LANGUAGE plpgsql
    SET enable_seqscan = off AS
$$
BEGIN
    PERFORM FROM outbox WHERE id = NEW.id;
    IF NOT FOUND THEN
        RETURN NULL; -- numbered by an earlier run, which gave it another ID
    END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('core:outbox-order', touched.partition))
    FROM (SELECT DISTINCT outbox_partition(key) AS partition FROM outbox
          WHERE tx = pg_current_xact_id() AND key IS NOT NULL ORDER BY 1) AS touched;
    -- The sequence and the time are read under the locks, in the order of the inserts.
    WITH numbered AS MATERIALIZED (
        SELECT written.id, nextval('outbox_seq_seq') AS seq, uuidv7() AS new_id
        FROM (SELECT id FROM outbox WHERE tx = pg_current_xact_id() ORDER BY seq) AS written)
    UPDATE outbox SET seq = numbered.seq, id = numbered.new_id, tx = NULL
    FROM numbered WHERE outbox.id = numbered.id;
    RETURN NULL;
END
$$;
