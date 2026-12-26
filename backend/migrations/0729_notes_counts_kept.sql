-- The numbers beside the lists of a note (replies, quotes, boosts, likes) and of a channel (its notes) count what is
-- open to everybody, and move here with whatever changes that: a note posted, shared with others, marked, listed or not
-- (its author locked or suspended), taken out of its channel, deleted, taken down or put back; a like given, taken back,
-- or its giver suspended. Open is a note that is listed and not for adults only. What a reader may see besides, or may
-- not see of these, is counted when they ask (`counts::apart`).
--
-- Rows are locked in one order by everything that takes several: notes, the newest first (so a note before the one it
-- answers or quotes, as a change of it does), then channels, then the counts of 0720, then hashtags. The names of the
-- triggers on `notes` sort before those of 0721, which run after them. A channel is locked for every note posted there,
-- also one that is not open: the post says in it that it is the latest. Who changes several notes one by one locks all of
-- this first (`note_counts::lock_around`). The numbers from before are counted by 0730.
CREATE FUNCTION note_counts_added() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM 1 FROM notes
    WHERE id IN (SELECT unnest(ARRAY[reply_to_id, quote_of_id]) FROM now_there WHERE listed AND NOT adults_only)
    ORDER BY id DESC FOR UPDATE;
    UPDATE notes n SET reply_count = n.reply_count + d.replies, quote_count = n.quote_count + d.quotes
    FROM (SELECT id, sum(reply) AS replies, sum(quote) AS quotes
          FROM (SELECT reply_to_id AS id, 1 AS reply, 0 AS quote FROM now_there WHERE listed AND NOT adults_only
                UNION ALL
                SELECT quote_of_id, 0, 1 FROM now_there WHERE listed AND NOT adults_only) one
          WHERE id IS NOT NULL GROUP BY id) d
    WHERE n.id = d.id;
    PERFORM 1 FROM note_channels WHERE id IN (SELECT channel_id FROM now_there) ORDER BY id FOR NO KEY UPDATE;
    UPDATE note_channels c SET note_count = c.note_count + d.notes
    FROM (SELECT channel_id, count(*) AS notes FROM now_there
          WHERE listed AND NOT adults_only AND channel_removed_at IS NULL GROUP BY channel_id) d
    WHERE c.id = d.channel_id;
    RETURN NULL;
END
$$;

CREATE FUNCTION note_counts_gone() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM 1 FROM notes
    WHERE id IN (SELECT unnest(ARRAY[reply_to_id, quote_of_id]) FROM before WHERE listed AND NOT adults_only)
    ORDER BY id DESC FOR UPDATE;
    UPDATE notes n SET reply_count = n.reply_count - d.replies, quote_count = n.quote_count - d.quotes
    FROM (SELECT id, sum(reply) AS replies, sum(quote) AS quotes
          FROM (SELECT reply_to_id AS id, 1 AS reply, 0 AS quote FROM before WHERE listed AND NOT adults_only
                UNION ALL
                SELECT quote_of_id, 0, 1 FROM before WHERE listed AND NOT adults_only) one
          WHERE id IS NOT NULL GROUP BY id) d
    WHERE n.id = d.id;
    PERFORM 1 FROM note_channels WHERE id IN (SELECT channel_id FROM before) ORDER BY id FOR NO KEY UPDATE;
    UPDATE note_channels c SET note_count = c.note_count - d.notes
    FROM (SELECT channel_id, count(*) AS notes FROM before
          WHERE listed AND NOT adults_only AND channel_removed_at IS NULL GROUP BY channel_id) d
    WHERE c.id = d.channel_id;
    RETURN NULL;
END
$$;

CREATE FUNCTION note_counts_moved() RETURNS trigger
    LANGUAGE plpgsql AS
$$
DECLARE
    was integer := (OLD.listed AND NOT OLD.adults_only)::integer;
    is_now integer := (NEW.listed AND NOT NEW.adults_only)::integer;
BEGIN
    -- What a note answers and quotes never changes.
    IF is_now <> was THEN
        PERFORM 1 FROM notes WHERE id IN (NEW.reply_to_id, NEW.quote_of_id) ORDER BY id DESC FOR UPDATE;
        UPDATE notes n
        SET reply_count = n.reply_count + CASE WHEN n.id = NEW.reply_to_id THEN is_now - was ELSE 0 END,
            quote_count = n.quote_count + CASE WHEN n.id = NEW.quote_of_id THEN is_now - was ELSE 0 END
        WHERE n.id IN (NEW.reply_to_id, NEW.quote_of_id);
    END IF;
    -- A note is in the channel it was posted into, until it is taken out or the channel goes.
    UPDATE note_channels
    SET note_count = note_count + CASE WHEN NEW.channel_id = OLD.channel_id AND NEW.channel_removed_at IS NULL THEN is_now ELSE 0 END
                                - CASE WHEN OLD.channel_removed_at IS NULL THEN was ELSE 0 END
    WHERE id = OLD.channel_id;
    RETURN NULL;
END
$$;

CREATE TRIGGER note_counts_added AFTER INSERT ON notes
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_counts_added();
CREATE TRIGGER note_counts_gone AFTER DELETE ON notes
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION note_counts_gone();
-- Per row for its condition, as `notes_moved` (0721): the numbers themselves change all the time and move nothing here.
CREATE TRIGGER note_counts_moved AFTER UPDATE ON notes
    FOR EACH ROW
    WHEN ((OLD.listed AND NOT OLD.adults_only, OLD.channel_id, OLD.channel_removed_at IS NULL)
          IS DISTINCT FROM
          (NEW.listed AND NOT NEW.adults_only, NEW.channel_id, NEW.channel_removed_at IS NULL))
    EXECUTE FUNCTION note_counts_moved();

-- For `note_likes` and `note_renotes`, which differ in the number they are for.
CREATE FUNCTION note_reactions_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
DECLARE
    moved jsonb;
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT jsonb_object_agg(note_id, n) INTO moved
        FROM (SELECT note_id, count(*) AS n FROM now_there WHERE NOT suspended GROUP BY note_id) d;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT jsonb_object_agg(note_id, n) INTO moved
        FROM (SELECT note_id, -count(*) AS n FROM before WHERE NOT suspended GROUP BY note_id) d;
    ELSE
        SELECT jsonb_object_agg(note_id, n) INTO moved
        FROM (SELECT note_id, sum(way) AS n
              FROM (SELECT note_id, 1 AS way FROM now_there WHERE NOT suspended
                    UNION ALL
                    SELECT note_id, -1 FROM before WHERE NOT suspended) one
              GROUP BY note_id HAVING sum(way) <> 0) d;
    END IF;
    IF moved IS NULL THEN
        RETURN NULL;
    END IF;
    PERFORM 1 FROM notes WHERE id IN (SELECT key::uuid FROM jsonb_each_text(moved)) ORDER BY id DESC FOR UPDATE;
    UPDATE notes n
    SET like_count = n.like_count + CASE TG_TABLE_NAME WHEN 'note_likes' THEN d.value::bigint ELSE 0 END,
        renote_count = n.renote_count + CASE TG_TABLE_NAME WHEN 'note_renotes' THEN d.value::bigint ELSE 0 END
    FROM jsonb_each_text(moved) d WHERE n.id = d.key::uuid;
    RETURN NULL;
END
$$;

CREATE TRIGGER note_likes_added AFTER INSERT ON note_likes
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_reactions_count();
CREATE TRIGGER note_likes_changed AFTER UPDATE ON note_likes
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_reactions_count();
CREATE TRIGGER note_likes_gone AFTER DELETE ON note_likes
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION note_reactions_count();
CREATE TRIGGER note_renotes_added AFTER INSERT ON note_renotes
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_reactions_count();
CREATE TRIGGER note_renotes_changed AFTER UPDATE ON note_renotes
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_reactions_count();
CREATE TRIGGER note_renotes_gone AFTER DELETE ON note_renotes
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION note_reactions_count();
