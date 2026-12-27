-- The number of clips a note is in counts what is open to everybody, as the numbers of 0729 do: the public clips of
-- accounts that are not suspended. It moves here with whatever changes that: a note put into a clip or taken out, a clip
-- made public or private or deleted, its owner suspended or let back (`authors::sync_author`), a note taken down or put
-- back. What a reader sees besides (their own private clips) or does not see of these is counted when they ask
-- (`note_counts`). An entry says itself whose clip it is in and whether that is open: a clip that goes takes its entries
-- with it, when nobody can ask it any more, and a reader's own number must not go over every clip a note is in.
--
-- Rows are locked in the order of 0729, a clip before the notes in it.
ALTER TABLE note_clips ADD COLUMN suspended boolean NOT NULL DEFAULT false;
ALTER TABLE note_clip_items
    ADD COLUMN owner_id uuid,
    ADD COLUMN open boolean NOT NULL DEFAULT false,
    -- For the entries there are already it holds once 0735 has been over them; 0737 says so.
    ADD CONSTRAINT note_clip_items_owner_id_not_null NOT NULL owner_id NOT VALID;

CREATE FUNCTION note_clip_item_of_clip() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    SELECT owner_id, public AND NOT suspended INTO NEW.owner_id, NEW.open FROM note_clips WHERE id = NEW.clip_id FOR SHARE;
    NEW.open := coalesce(NEW.open, false);
    RETURN NEW;
END
$$;
CREATE TRIGGER note_clip_item_of_clip BEFORE INSERT ON note_clip_items
    FOR EACH ROW EXECUTE FUNCTION note_clip_item_of_clip();

CREATE FUNCTION note_clip_opened() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    UPDATE note_clip_items SET owner_id = NEW.owner_id, open = NEW.public AND NOT NEW.suspended WHERE clip_id = NEW.id;
    RETURN NULL;
END
$$;
CREATE TRIGGER note_clip_opened AFTER UPDATE ON note_clips
    FOR EACH ROW
    WHEN ((OLD.public AND NOT OLD.suspended) IS DISTINCT FROM (NEW.public AND NOT NEW.suspended))
    EXECUTE FUNCTION note_clip_opened();

CREATE FUNCTION note_clip_items_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
DECLARE
    moved jsonb;
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT jsonb_object_agg(note_id, n) INTO moved
        FROM (SELECT note_id, count(*) AS n FROM now_there WHERE open GROUP BY note_id) d;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT jsonb_object_agg(note_id, n) INTO moved
        FROM (SELECT note_id, -count(*) AS n FROM before WHERE open GROUP BY note_id) d;
    ELSE
        SELECT jsonb_object_agg(note_id, n) INTO moved
        FROM (SELECT note_id, sum(way) AS n
              FROM (SELECT note_id, 1 AS way FROM now_there WHERE open
                    UNION ALL
                    SELECT note_id, -1 FROM before WHERE open) one
              GROUP BY note_id HAVING sum(way) <> 0) d;
    END IF;
    IF moved IS NULL THEN
        RETURN NULL;
    END IF;
    PERFORM 1 FROM notes WHERE id IN (SELECT key::uuid FROM jsonb_each_text(moved)) ORDER BY id DESC FOR UPDATE;
    UPDATE notes n SET clip_count = n.clip_count + d.value::bigint
    FROM jsonb_each_text(moved) d WHERE n.id = d.key::uuid;
    RETURN NULL;
END
$$;
CREATE TRIGGER note_clip_items_added AFTER INSERT ON note_clip_items
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_clip_items_count();
CREATE TRIGGER note_clip_items_changed AFTER UPDATE ON note_clip_items
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION note_clip_items_count();
CREATE TRIGGER note_clip_items_gone AFTER DELETE ON note_clip_items
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION note_clip_items_count();
