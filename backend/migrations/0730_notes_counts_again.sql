-- no-transaction
-- The numbers of 0729 for what is there already: the notes counted every reply and quote so far, whoever may see it, and
-- the likes and boosts of suspended accounts. In steps that commit by themselves, so that nobody who writes waits for
-- more than one of them. A step holds the rows before it counts what belongs to them, so what is added or taken away
-- meanwhile moves the number after it. One that was stopped in the middle starts over and finds what it did right.
DO $$
DECLARE
    account uuid := '00000000-0000-0000-0000-000000000000';
    last    uuid := '00000000-0000-0000-0000-000000000000';
    until   uuid;
    done    boolean;
    held    uuid[];
BEGIN
    -- Whoever liked or boosted is known to the job that finds a missed suspension (`notes.author_standing`), which
    -- also learns there whether they are locked.
    INSERT INTO note_authors (user_id, locked, suspended)
    SELECT u.id, false, u.banned_at IS NOT NULL FROM users u
    WHERE (EXISTS (SELECT 1 FROM note_likes WHERE user_id = u.id) OR EXISTS (SELECT 1 FROM note_renotes WHERE user_id = u.id))
      AND NOT EXISTS (SELECT 1 FROM note_authors WHERE user_id = u.id)
    ORDER BY u.id ON CONFLICT (user_id) DO NOTHING;
    COMMIT;

    -- The likes and boosts of the suspended, each account held as whoever writes such a copy does
    -- (`tokuly_social::lock_copies`), and the notes before them.
    LOOP
        SELECT id INTO account FROM users WHERE banned_at IS NOT NULL AND id > account ORDER BY id LIMIT 1;
        EXIT WHEN NOT FOUND;
        LOOP
            BEGIN
                PERFORM pg_advisory_xact_lock(hashtextextended('notes:author:' || account, 0));
                held := ARRAY(SELECT note_id FROM (
                    SELECT note_id FROM note_likes WHERE user_id = account AND NOT suspended
                    UNION SELECT note_id FROM note_renotes WHERE user_id = account AND NOT suspended) theirs LIMIT 1000);
                done := held = '{}' OR NOT EXISTS (SELECT 1 FROM users WHERE id = account AND banned_at IS NOT NULL);
                IF NOT done THEN
                    PERFORM 1 FROM notes WHERE id = ANY(held) ORDER BY id DESC FOR UPDATE;
                    UPDATE note_likes SET suspended = true WHERE user_id = account AND note_id = ANY(held);
                    UPDATE note_renotes SET suspended = true WHERE user_id = account AND note_id = ANY(held);
                END IF;
            EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
                done := false;
            END;
            COMMIT;
            EXIT WHEN done;
        END LOOP;
    END LOOP;

    LOOP
        SELECT id INTO until FROM (SELECT id FROM notes WHERE id > last ORDER BY id LIMIT 2000) step
        ORDER BY id DESC LIMIT 1;
        EXIT WHEN until IS NULL;
        BEGIN
            PERFORM 1 FROM notes WHERE id > last AND id <= until ORDER BY id DESC FOR UPDATE;
            UPDATE notes n
            SET reply_count = c.replies, quote_count = c.quotes, like_count = c.likes, renote_count = c.renotes
            FROM (SELECT p.id,
                         (SELECT count(*) FROM notes r WHERE r.reply_to_id = p.id AND r.listed AND NOT r.adults_only) AS replies,
                         (SELECT count(*) FROM notes q WHERE q.quote_of_id = p.id AND q.listed AND NOT q.adults_only) AS quotes,
                         (SELECT count(*) FROM note_likes l WHERE l.note_id = p.id AND NOT l.suspended) AS likes,
                         (SELECT count(*) FROM note_renotes b WHERE b.note_id = p.id AND NOT b.suspended) AS renotes
                  FROM notes p WHERE p.id > last AND p.id <= until) c
            WHERE n.id = c.id AND (n.reply_count, n.quote_count, n.like_count, n.renote_count)
                                  IS DISTINCT FROM (c.replies, c.quotes, c.likes, c.renotes);
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        COMMIT;
        last := until;
    END LOOP;

    last := '00000000-0000-0000-0000-000000000000';
    LOOP
        SELECT id INTO last FROM note_channels WHERE id > last ORDER BY id LIMIT 1;
        EXIT WHEN NOT FOUND;
        PERFORM 1 FROM note_channels WHERE id = last FOR UPDATE;
        UPDATE note_channels c SET note_count = counted.notes
        FROM (SELECT count(*) AS notes FROM notes n
              WHERE n.channel_id = last AND n.channel_removed_at IS NULL AND n.listed AND NOT n.adults_only) counted
        WHERE c.id = last AND c.note_count <> counted.notes;
        COMMIT;
    END LOOP;
END $$;
