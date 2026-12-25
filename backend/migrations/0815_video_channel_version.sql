-- Which of two copies of a channel's `ChannelSummary` is newer (`ChannelSummary.version`), as 0120 does for accounts.
-- What clients get is this and the owner's `verified_changes` together, since the mark is the channel's or its owner's.
ALTER TABLE channels
    ADD COLUMN version bigint NOT NULL DEFAULT 1 + floor(random() * 1073741824)::bigint;

CREATE FUNCTION raise_channel_version() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    NEW.version := OLD.version + 1;
    RETURN NEW;
END
$$;

-- The columns `ChannelRow::summary` (crates/video/src/channels.rs) reads.
CREATE TRIGGER channels_version
    BEFORE UPDATE OF handle, name, icon, verified, subscriber_count ON channels
    FOR EACH ROW
    WHEN ((OLD.handle::text, OLD.name, OLD.icon, OLD.verified, OLD.subscriber_count)
        IS DISTINCT FROM
          (NEW.handle::text, NEW.name, NEW.icon, NEW.verified, NEW.subscriber_count))
EXECUTE FUNCTION raise_channel_version();
