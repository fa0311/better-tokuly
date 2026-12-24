-- What is shown to one person at a time, for moments (a photo that opens once): the holder itself may have no end,
-- every address it hands out has one (crates/media/src/timed.rs). Its objects are out of the public bucket like those
-- of content with an end.
ALTER TABLE media_asset_holders ADD COLUMN addressed boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION media_asset_timed() RETURNS trigger LANGUAGE plpgsql AS
$$
DECLARE
    asset uuid := COALESCE(NEW.asset_id, OLD.asset_id);
    open_ended boolean;
BEGIN
    SELECT bool_or(ends_at IS NULL AND NOT addressed) INTO open_ended
    FROM media_asset_holders WHERE asset_id = asset AND NOT keeps;
    UPDATE media_assets SET timed = NOT open_ended
    WHERE id = asset AND kind <> 4 AND open_ended IS NOT NULL AND timed = open_ended;
    RETURN NULL;
END
$$;
