-- Keeps the counts of 0720 what `notes` says, whatever writes it: a note posted, shared with others, marked, listed or
-- not (its author locked or suspended), deleted, taken down or put back. Each locks all
-- counts of the author first, in the order of their key, so that two changes do not wait for each other in a circle; and
-- in every transaction of this domain the notes come before the counts, and those before the hashtags.

-- The notes from before, in this file so that none changes in between: this keeps writers of `notes` out until the
-- transaction ends. Reading goes on.
LOCK TABLE notes IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO note_audience_counts (author_id, visibility, circle_id, listed, adults_only, notes, replies)
SELECT author_id, visibility, circle_id, listed, adults_only,
       count(*) FILTER (WHERE reply_to_id IS NULL), count(*) FILTER (WHERE reply_to_id IS NOT NULL)
FROM notes GROUP BY author_id, visibility, circle_id, listed, adults_only;

CREATE FUNCTION notes_added_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM 1 FROM note_audience_counts WHERE author_id IN (SELECT author_id FROM now_there)
    ORDER BY author_id, visibility, circle_id, listed, adults_only FOR UPDATE;
    INSERT INTO note_audience_counts AS c (author_id, visibility, circle_id, listed, adults_only, notes, replies)
    SELECT author_id, visibility, circle_id, listed, adults_only,
           count(*) FILTER (WHERE reply_to_id IS NULL), count(*) FILTER (WHERE reply_to_id IS NOT NULL)
    FROM now_there GROUP BY author_id, visibility, circle_id, listed, adults_only
    ORDER BY author_id, visibility, circle_id, listed, adults_only
    ON CONFLICT ON CONSTRAINT note_audience_counts_key
        DO UPDATE SET notes = c.notes + EXCLUDED.notes, replies = c.replies + EXCLUDED.replies;
    RETURN NULL;
END
$$;

CREATE FUNCTION notes_gone_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM 1 FROM note_audience_counts WHERE author_id IN (SELECT author_id FROM before)
    ORDER BY author_id, visibility, circle_id, listed, adults_only FOR UPDATE;
    UPDATE note_audience_counts c SET notes = c.notes - d.notes, replies = c.replies - d.replies
    FROM (SELECT author_id, visibility, circle_id, listed, adults_only,
                 count(*) FILTER (WHERE reply_to_id IS NULL) AS notes,
                 count(*) FILTER (WHERE reply_to_id IS NOT NULL) AS replies
          FROM before GROUP BY author_id, visibility, circle_id, listed, adults_only) d
    WHERE c.author_id = d.author_id AND c.visibility = d.visibility AND c.circle_id IS NOT DISTINCT FROM d.circle_id
      AND c.listed = d.listed AND c.adults_only = d.adults_only;
    RETURN NULL;
END
$$;

CREATE FUNCTION notes_moved_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM 1 FROM note_audience_counts WHERE author_id IN (OLD.author_id, NEW.author_id)
    ORDER BY author_id, visibility, circle_id, listed, adults_only FOR UPDATE;
    INSERT INTO note_audience_counts (author_id, visibility, circle_id, listed, adults_only)
    VALUES (NEW.author_id, NEW.visibility, NEW.circle_id, NEW.listed, NEW.adults_only)
    ON CONFLICT ON CONSTRAINT note_audience_counts_key DO NOTHING;
    UPDATE note_audience_counts c
    SET notes = c.notes + CASE WHEN d.reply THEN 0 ELSE d.way END, replies = c.replies + CASE WHEN d.reply THEN d.way ELSE 0 END
    FROM (VALUES (OLD.author_id, OLD.visibility, OLD.circle_id, OLD.listed, OLD.adults_only, OLD.reply_to_id IS NOT NULL, -1),
                 (NEW.author_id, NEW.visibility, NEW.circle_id, NEW.listed, NEW.adults_only, NEW.reply_to_id IS NOT NULL, 1))
         AS d(author_id, visibility, circle_id, listed, adults_only, reply, way)
    WHERE c.author_id = d.author_id AND c.visibility = d.visibility AND c.circle_id IS NOT DISTINCT FROM d.circle_id
      AND c.listed = d.listed AND c.adults_only = d.adults_only;
    RETURN NULL;
END
$$;

CREATE TRIGGER notes_added AFTER INSERT ON notes
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION notes_added_count();
CREATE TRIGGER notes_gone AFTER DELETE ON notes
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION notes_gone_count();
-- Per row, unlike the other two, because only that takes a condition: likes, views and replies change notes all the
-- time and move nothing here. What does is changed note by note.
CREATE TRIGGER notes_moved AFTER UPDATE ON notes
    FOR EACH ROW
    WHEN ((OLD.author_id, OLD.visibility, OLD.circle_id, OLD.listed, OLD.adults_only, OLD.reply_to_id IS NULL)
          IS DISTINCT FROM
          (NEW.author_id, NEW.visibility, NEW.circle_id, NEW.listed, NEW.adults_only, NEW.reply_to_id IS NULL))
    EXECUTE FUNCTION notes_moved_count();
