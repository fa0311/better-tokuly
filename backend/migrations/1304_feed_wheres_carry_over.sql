-- no-transaction
-- The locations of the entries stored so far, in steps that commit by
-- themselves, so that nobody who writes to the log waits for more than one of
-- them. One that was stopped in the middle goes on where it was: what has
-- moved has its `where_id`.
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        last := feed_carry_wheres(last, 2000);
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
END $$;
