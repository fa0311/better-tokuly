-- What everyone could see and only chosen people see from now on leaves the addresses it had
-- (crates/media/src/assets.rs, "Narrowed assets").

ALTER TABLE media_assets
    -- The segment of its addresses that is new with each narrowing: `img/<id>/<place>/…`. '' for an upload that
    -- was never narrowed, which has none: every address from before this file stays as it is.
    ADD COLUMN place      text NOT NULL DEFAULT '',
    -- The place it goes to: it was narrowed, and its files are not there yet.
    ADD COLUMN next_place text,
    -- From when on files outside its place are to be deleted, and copies of its addresses to be brought up to date.
    ADD COLUMN strays_at  timestamptz;

-- `value`, in which addresses of the asset may stand, with those at its place.
CREATE FUNCTION media_at_place(value text, asset uuid, place text) RETURNS text LANGUAGE sql IMMUTABLE AS
$$
    SELECT CASE WHEN place = '' THEN value ELSE regexp_replace(
        value,
        '/(img|anim|video|audio|file)/' || asset || '/(?!' || place || '/)(?:p-[0-9a-f]{32}/)?',
        '/\1/' || asset || '/' || place || '/',
        'g'
    ) END
$$;

-- Takes the place of `media_asset_timed` (0408, 0416): what follows from who shows an asset, and to whom. Whoever changes a
-- holder has the asset locked, so this sees every other change.
CREATE FUNCTION media_asset_shown() RETURNS trigger LANGUAGE plpgsql AS
$$
DECLARE
    asset uuid := COALESCE(NEW.asset_id, OLD.asset_id);
    open_ended boolean;
    is_open boolean;
BEGIN
    -- (A holder from before screening does not say to whom, and counts as open.)
    SELECT bool_or(ends_at IS NULL AND NOT addressed), bool_or(open IS NOT FALSE) INTO open_ended, is_open
    FROM media_asset_holders WHERE asset_id = asset AND NOT keeps;
    UPDATE media_assets SET timed = NOT open_ended
    WHERE id = asset AND kind <> 4 AND open_ended IS NOT NULL AND timed = open_ended;
    IF is_open THEN
        -- Opened again before it was moved: it stays, and what was copied already goes.
        UPDATE media_assets SET next_place = NULL, strays_at = now() WHERE id = asset AND next_place IS NOT NULL;
    ELSIF TG_OP <> 'INSERT' AND OLD.open IS NOT FALSE AND NOT OLD.keeps THEN
        -- One that could not be shown yet has no address anyone was given, and that of a private file runs out.
        UPDATE media_assets SET next_place = 'p-' || replace(gen_random_uuid()::text, '-', '')
        WHERE id = asset AND next_place IS NULL AND status IN (3, 5) AND url <> '' AND deleted_at IS NULL;
    END IF;
    RETURN NULL;
END
$$;

CREATE TRIGGER media_asset_shown AFTER INSERT OR UPDATE OR DELETE ON media_asset_holders
    FOR EACH ROW EXECUTE FUNCTION media_asset_shown();
DROP TRIGGER media_asset_timed ON media_asset_holders;
DROP FUNCTION media_asset_timed();
