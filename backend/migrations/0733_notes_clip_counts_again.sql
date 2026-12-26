-- no-transaction
-- What 0731 keeps, for the clips there are already. In steps that commit by themselves, so that nobody who writes waits
-- for more than one of them; a step holds the clips and the notes before it counts. One that was stopped in the middle
-- starts over and finds what it did right.
DO $$
DECLARE
    last  uuid := '00000000-0000-0000-0000-000000000000';
    step  uuid[];
BEGIN
    LOOP
        step := ARRAY(SELECT id FROM note_clips WHERE id > last ORDER BY id LIMIT 1000);
        EXIT WHEN step = '{}';
        UPDATE note_clips c SET suspended = u.banned_at IS NOT NULL
        FROM users u
        WHERE c.id = ANY(step) AND u.id = c.owner_id AND c.suspended <> (u.banned_at IS NOT NULL);
        COMMIT;
        last := step[array_upper(step, 1)];
    END LOOP;

    last := '00000000-0000-0000-0000-000000000000';
    LOOP
        -- The notes in clips, and those that say they are in one.
        step := ARRAY(SELECT id FROM notes n
                      WHERE id > last AND (clip_count <> 0 OR EXISTS (SELECT 1 FROM note_clip_items i WHERE i.note_id = n.id))
                      ORDER BY id LIMIT 1000);
        EXIT WHEN step = '{}';
        BEGIN
            PERFORM 1 FROM note_clips WHERE id IN (SELECT clip_id FROM note_clip_items WHERE note_id = ANY(step))
            ORDER BY id FOR SHARE;
            PERFORM 1 FROM notes WHERE id = ANY(step) ORDER BY id DESC FOR UPDATE;
            UPDATE note_clip_items i SET owner_id = c.owner_id, open = c.public AND NOT c.suspended
            FROM note_clips c
            WHERE i.note_id = ANY(step) AND c.id = i.clip_id
              AND (i.owner_id, i.open) IS DISTINCT FROM (c.owner_id, c.public AND NOT c.suspended);
            UPDATE notes n SET clip_count = c.clips
            FROM (SELECT s.id, (SELECT count(*) FROM note_clip_items i WHERE i.note_id = s.id AND i.open) AS clips
                  FROM unnest(step) AS s(id)) c
            WHERE n.id = c.id AND n.clip_count <> c.clips;
        EXCEPTION WHEN lock_not_available OR deadlock_detected THEN
            CONTINUE;
        END;
        COMMIT;
        last := step[array_upper(step, 1)];
    END LOOP;
END $$;
