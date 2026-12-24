-- The check-ins of the last hour once more: what a server of the version
-- before wrote while 1308 ran. IDs are in the order of time, so only those are
-- read, and nothing but their rows is locked. (What such a server still has on
-- its way is settled when it arrives in the log.)
DO $$
DECLARE
    hour_ago uuid := uuidv7(interval '-1 hour');
    last uuid;
BEGIN
    last := hour_ago;
    LOOP
        last := feed_settle_check_ins(last, 2000);
        EXIT WHEN last IS NULL;
    END LOOP;
    last := hour_ago;
    LOOP
        last := geo_settle_check_ins(last, 2000);
        EXIT WHEN last IS NULL;
    END LOOP;
    last := hour_ago;
    LOOP
        last := notify_settle_check_ins(last, 2000);
        EXIT WHEN last IS NULL;
    END LOOP;
END $$;
DROP FUNCTION feed_settle_check_ins(uuid, integer);
DROP FUNCTION geo_settle_check_ins(uuid, integer);
DROP FUNCTION notify_settle_check_ins(uuid, integer);
