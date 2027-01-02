-- The numbering of events at commit took its time from the planner's guess, under the locks every other commit of
-- the partition waits for (#4140). `outbox` is a queue: it is often empty when it is analysed, and then the planner
-- expects one row whatever is in it. The statement that numbers found each row again by its ID, and with that guess
-- walking the whole primary key once and comparing every row of it with every event of the transaction cost as
-- little as looking each one up: 8,000 events took seconds, and a single event beside 300,000 that waited, 63 ms.
--
-- Now no row is looked for twice. The transaction's rows are read once, through the index of rows still being
-- written (`outbox_tx`), with where each one lies; they are put in the order of the inserts; and each is written at
-- its place. A row's place (`ctid`) is safe to use here: nobody else sees these rows yet, so nobody moves them, and
-- it is read and used in one statement. The time is in proportion to the transaction's own events, whatever waits
-- and whatever the statistics say.
--
-- What `seq` says is unchanged (0006_core_outbox_partitions.sql): the locks are taken first, the lowest partition
-- first, and the sequence and the time are read under them, in the order of the inserts.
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
    -- `mine` has no order to offer an index for, so it is read by `tx` alone; the order comes after.
    WITH mine AS MATERIALIZED (
        SELECT ctid AS place, seq FROM outbox WHERE tx = pg_current_xact_id()),
    numbered AS MATERIALIZED (
        SELECT written.place, nextval('outbox_seq_seq') AS seq, uuidv7() AS new_id
        FROM (SELECT place FROM mine ORDER BY seq) AS written)
    UPDATE outbox SET seq = numbered.seq, id = numbered.new_id, tx = NULL
    FROM numbered WHERE outbox.ctid = numbered.place;
    RETURN NULL;
END
$$;
