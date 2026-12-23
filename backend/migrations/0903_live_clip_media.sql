-- What a clip plays is asked of the media domain when it is shown; its poster
-- is `thumbnail` already.
DROP TRIGGER live_clips_updated_at ON live_clips;
ALTER TABLE live_clips DROP COLUMN playback;
CREATE TRIGGER live_clips_updated_at
    BEFORE UPDATE OF title, status ON live_clips
    FOR EACH ROW
EXECUTE FUNCTION set_updated_at();
