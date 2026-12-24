-- Content with an end takes its uploads with it at that moment, not when a job gets to it
-- (crates/media/src/assets.rs, "Uploads with an end").

-- Until when the holder shows the asset; NULL: until it lets go.
ALTER TABLE media_asset_holders ADD COLUMN ends_at timestamptz;

-- Everything that shows the asset has an end: its objects are out of the public bucket, and it is served by addresses
-- that carry the end (crates/media/src/timed.rs). Follows the holders, below; one that nothing shows stays as it is.
ALTER TABLE media_assets ADD COLUMN timed boolean NOT NULL DEFAULT false;

-- Whoever changes a holder has the asset locked, so this sees every other change. The addresses of a file
-- (`ASSET_KIND_FILE`) run out by themselves.
CREATE FUNCTION media_asset_timed() RETURNS trigger LANGUAGE plpgsql AS
$$
DECLARE
    asset uuid := COALESCE(NEW.asset_id, OLD.asset_id);
    open_ended boolean;
BEGIN
    SELECT bool_or(ends_at IS NULL) INTO open_ended FROM media_asset_holders WHERE asset_id = asset AND NOT keeps;
    UPDATE media_assets SET timed = NOT open_ended
    WHERE id = asset AND kind <> 4 AND open_ended IS NOT NULL AND timed = open_ended;
    RETURN NULL;
END
$$;

CREATE TRIGGER media_asset_timed AFTER INSERT OR UPDATE OR DELETE ON media_asset_holders
    FOR EACH ROW EXECUTE FUNCTION media_asset_timed();
