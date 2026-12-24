-- no-transaction
-- The check-ins of the last hour once more, in steps as in 1308: what a server
-- of the version before wrote while 1308 ran. IDs are in the order of time, so
-- only those are read. (What such a server still has on its way is settled when
-- it arrives in the log.) Then the functions go.
DO $$
DECLARE
    hour_ago uuid := uuidv7(interval '-1 hour');
    last uuid;
BEGIN
    last := hour_ago;
    LOOP
        BEGIN
            last := feed_settle_check_ins(last, 2000);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
    last := hour_ago;
    LOOP
        BEGIN
            last := geo_settle_check_ins(last, 2000);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
    last := hour_ago;
    LOOP
        BEGIN
            last := notify_settle_check_ins(last, 2000);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        EXIT WHEN last IS NULL;
        COMMIT;
    END LOOP;
    DROP FUNCTION feed_settle_check_ins(uuid, integer);
    DROP FUNCTION geo_settle_check_ins(uuid, integer);
    DROP FUNCTION notify_settle_check_ins(uuid, integer);
END $$;
