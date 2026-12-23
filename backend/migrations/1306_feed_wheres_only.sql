-- The entries written with a location while 1303 ran, and then the columns go.
-- IDs are in the order of time, so those are above the last one that moved; an
-- hour below it is looked through again for what was being written just then.
-- (Looking through all of them would keep the log locked for that long.)
LOCK TABLE activities IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
    last uuid;
BEGIN
    SELECT id INTO last FROM activities WHERE where_id IS NOT NULL ORDER BY where_id DESC LIMIT 1;
    last := CASE WHEN uuid_extract_version(last) = 7
        THEN (lpad(to_hex((extract(epoch FROM uuid_extract_timestamp(last)) * 1000)::bigint - 3600000), 12, '0')
              || '70008000000000000000')::uuid
        ELSE '00000000-0000-0000-0000-000000000000' END;
    LOOP
        last := feed_carry_wheres(last, 2000);
        EXIT WHEN last IS NULL;
    END LOOP;
END $$;
DROP FUNCTION feed_carry_wheres(uuid, integer);
DROP INDEX activities_located;
ALTER TABLE activities DROP COLUMN lat, DROP COLUMN lng;
