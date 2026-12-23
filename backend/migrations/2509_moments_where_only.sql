-- What was posted and who signed up while 2507 and 2508 ran, and then the
-- columns go.
LOCK TABLE moments, moment_vlogs, moment_settings IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        last := moments_carry_wheres(last, 2000);
        EXIT WHEN last IS NULL;
    END LOOP;
    last := '00000000-0000-0000-0000-000000000000';
    LOOP
        last := moments_carry_setting(last, 10000);
        EXIT WHEN last IS NULL;
    END LOOP;
END $$;
DROP FUNCTION moments_carry_setting(uuid, integer);
DROP FUNCTION moments_carry_wheres(uuid, integer);
DROP FUNCTION moments_seen_by(uuid, timestamptz);
DROP VIEW moments_located;
ALTER TABLE moments DROP COLUMN lat, DROP COLUMN lng;
ALTER TABLE moment_vlogs DROP COLUMN lat, DROP COLUMN lng;
ALTER TABLE moment_settings DROP COLUMN share_location, DROP COLUMN location_chosen;
