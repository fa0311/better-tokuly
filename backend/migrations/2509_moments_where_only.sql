-- Who signed up and what was posted while 2507 and 2508 ran, and then the
-- columns go. The accounts first, before anything is locked. What was posted
-- meanwhile has an ID above the last one that moved (see 1306).
DO $$
DECLARE
    last uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    LOOP
        last := moments_carry_setting(last, 10000);
        EXIT WHEN last IS NULL;
    END LOOP;
END $$;
LOCK TABLE moments, moment_vlogs, moment_settings IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
    last uuid;
BEGIN
    SELECT subject_id INTO last FROM geo_wheres
    WHERE subject_id IS NOT NULL AND subject_type IN (27, 30) ORDER BY subject_id DESC LIMIT 1;
    last := CASE WHEN uuid_extract_version(last) = 7
        THEN (lpad(to_hex((extract(epoch FROM uuid_extract_timestamp(last)) * 1000)::bigint - 3600000), 12, '0')
              || '70008000000000000000')::uuid
        ELSE '00000000-0000-0000-0000-000000000000' END;
    LOOP
        last := moments_carry_wheres(last, 2000);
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
