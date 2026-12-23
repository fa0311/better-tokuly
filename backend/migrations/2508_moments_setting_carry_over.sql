-- no-transaction
-- The setting of every account, in steps that commit by themselves, so that
-- nobody who changes their account waits for more than one of them. One that
-- was stopped in the middle can start over: what is stored stays.
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        last := moments_carry_setting(last, 1000);
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
END $$;
