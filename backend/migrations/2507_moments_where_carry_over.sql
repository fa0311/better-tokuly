-- no-transaction
-- The places of the moments and vlogs stored so far, in steps that commit by
-- themselves. One that was stopped in the middle can start over: what has
-- moved is passed by.
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        last := moments_carry_wheres(last, 2000);
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
END $$;
