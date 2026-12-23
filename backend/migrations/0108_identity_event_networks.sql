-- no-transaction
-- The network (0107) of the events there are, in steps that commit by themselves: a sign-in writes to
-- this table and waits for no more than one of them. One that was stopped in the middle can run again.
DO $$
DECLARE
    step uuid[];
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        SELECT array_agg(id ORDER BY id) INTO step FROM (
            SELECT id FROM security_events WHERE id > last ORDER BY id LIMIT 5000) AS next;
        EXIT WHEN step IS NULL;
        UPDATE security_events
        SET network = network(set_masklen(ip::inet, CASE family(ip::inet) WHEN 6 THEN 64 ELSE 32 END))
        WHERE id = ANY (step) AND network IS NULL AND ip <> '' AND pg_input_is_valid(ip, 'inet');
        COMMIT;
        last := step[cardinality(step)];
    END LOOP;
END $$;
