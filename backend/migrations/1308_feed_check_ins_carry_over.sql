-- no-transaction
-- The check-ins stored so far, in steps that commit by themselves, so that
-- nobody who writes waits for more than one of them. One that was stopped in
-- the middle starts over: what is settled is not touched again. Visits come
-- after the entries, which know more. (A step takes many people's rows, and
-- somebody who writes several of them in another order may wait for it while
-- it waits for them: then the step lets go and is tried again.)
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        BEGIN
            last := feed_settle_check_ins(last, 2000);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
    last := '00000000-0000-0000-0000-000000000000';
    LOOP
        BEGIN
            last := geo_settle_check_ins(last, 2000);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
    last := '00000000-0000-0000-0000-000000000000';
    LOOP
        BEGIN
            last := notify_settle_check_ins(last, 2000);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
END $$;
