-- The entries written with a location while 1303 ran, and then the columns go.
LOCK TABLE activities IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        last := feed_carry_wheres(last, 2000);
        EXIT WHEN last IS NULL;
    END LOOP;
END $$;
DROP FUNCTION feed_carry_wheres(uuid, integer);
DROP INDEX activities_located;
ALTER TABLE activities DROP COLUMN lat, DROP COLUMN lng;
