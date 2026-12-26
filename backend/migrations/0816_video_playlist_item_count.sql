-- How many videos a playlist has is counted for whoever asks (`playlists::counts`): the videos are other people's, and
-- each reader may watch others of them. The number kept here counted all of them, whoever may, and nothing reads it now.
DROP TRIGGER playlist_items_count ON playlist_items;
DROP FUNCTION playlist_items_count();
ALTER TABLE playlists DROP COLUMN item_count;

-- What the trigger did besides: a playlist whose videos change is the one changed last.
CREATE FUNCTION playlist_items_changed() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    UPDATE playlists SET updated_at = now() WHERE id = COALESCE(NEW.playlist_id, OLD.playlist_id);
    RETURN NULL;
END
$$;

CREATE TRIGGER playlist_items_changed AFTER INSERT OR DELETE ON playlist_items
    FOR EACH ROW EXECUTE FUNCTION playlist_items_changed();
