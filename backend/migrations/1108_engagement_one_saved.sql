-- What a person saves is in one place, wherever they saved it (#3054). There were four: the bookmarks here, the saved
-- shorts (`short_saves`), the saved places (`geo_saved_places`) and the clips of notes (`note_clips`). The bookmarks
-- stay, and what the others hold is carried over:
--
-- - everything saved anywhere is in the collection each person has for that (`is_default`), once: a thing that was in two
--   places is there as of the later time;
-- - the saved places are also in お気に入り (`is_favorites`), another collection everybody has;
-- - a clip is a collection, with its ID, its name, its description and whether everybody may see it.
--
-- What a takedown keeps of the other three becomes what it would have kept of the bookmarks, and comes back like them.
ALTER TABLE bookmark_collections
    ADD COLUMN description text NOT NULL DEFAULT '',
    -- Everybody may see it, each what they may see of it.
    ADD COLUMN public boolean NOT NULL DEFAULT false,
    ADD COLUMN is_favorites boolean NOT NULL DEFAULT false,
    ADD CONSTRAINT bookmark_collections_everybody_has CHECK (NOT (is_default AND (is_favorites OR public))),
    -- With the constraint that a name is there once: two clips could have the same.
    DROP COLUMN name_key;
CREATE UNIQUE INDEX bookmark_collections_favorites ON bookmark_collections (user_id) WHERE is_favorites;
CREATE INDEX bookmark_collections_public ON bookmark_collections (user_id, updated_at DESC, id DESC) WHERE public;

-- (Tests build some of these domains without the others.)
DO $$
BEGIN
    -- 3, 6 and 15 are SUBJECT_TYPE_NOTE, _SHORT and _PLACE. `collection_id` is the clip a note was in.
    CREATE TEMPORARY TABLE carried (
        user_id uuid, subject_type integer, subject_id uuid, owner_id uuid, saved_at timestamptz,
        collection_id uuid, favorite boolean NOT NULL DEFAULT false
    ) ON COMMIT DROP;
    -- The same, of what is taken down.
    CREATE TEMPORARY TABLE kept (
        action_id uuid, user_id uuid, subject_type integer, subject_id uuid, saved_at timestamptz,
        collection_id uuid, favorite boolean NOT NULL DEFAULT false
    ) ON COMMIT DROP;
    -- A collection that only gets its number right has not changed.
    ALTER TABLE bookmark_collections DISABLE TRIGGER bookmark_collections_updated_at;

    IF to_regclass('short_saves') IS NOT NULL THEN
        INSERT INTO carried SELECT v.user_id, 6, v.short_id, s.owner_id, v.created_at
        FROM short_saves v JOIN shorts s ON s.id = v.short_id;
        INSERT INTO kept SELECT r.action_id, v.user_id, 6, v.short_id, v.created_at
        FROM content_takedown_rows r, jsonb_populate_record(NULL::short_saves, r.data) v WHERE r.table_name = 'short_saves';
    END IF;
    IF to_regclass('geo_saved_places') IS NOT NULL THEN
        INSERT INTO carried SELECT v.user_id, 15, v.place_id, p.owner_id, v.created_at, NULL, true
        FROM geo_saved_places v JOIN geo_places p ON p.id = v.place_id;
        INSERT INTO kept SELECT r.action_id, v.user_id, 15, v.place_id, v.created_at, NULL, true
        FROM content_takedown_rows r, jsonb_populate_record(NULL::geo_saved_places, r.data) v
        WHERE r.table_name = 'geo_saved_places';
    END IF;
    IF to_regclass('note_clips') IS NOT NULL THEN
        INSERT INTO bookmark_collections (id, user_id, name, description, public, created_at, updated_at)
        SELECT id, owner_id, name, description, public, created_at, updated_at FROM note_clips;
        INSERT INTO carried SELECT c.owner_id, 3, i.note_id, n.author_id, i.added_at, c.id
        FROM note_clip_items i JOIN note_clips c ON c.id = i.clip_id JOIN notes n ON n.id = i.note_id;
        -- One whose clip was deleted meanwhile goes with it.
        INSERT INTO kept SELECT r.action_id, c.owner_id, 3, i.note_id, i.added_at, c.id
        FROM content_takedown_rows r CROSS JOIN LATERAL jsonb_populate_record(NULL::note_clip_items, r.data) i
        JOIN note_clips c ON c.id = i.clip_id
        WHERE r.table_name = 'note_clip_items';
    END IF;

    INSERT INTO bookmark_collections (user_id, name, is_default)
    SELECT c.user_id, 'saved', true FROM (SELECT user_id FROM carried UNION SELECT user_id FROM kept) c
    WHERE EXISTS (SELECT 1 FROM users u WHERE u.id = c.user_id)
    ON CONFLICT DO NOTHING;
    INSERT INTO bookmark_collections (user_id, name, is_favorites)
    SELECT c.user_id, 'favorites', true
    FROM (SELECT user_id FROM carried WHERE favorite UNION SELECT user_id FROM kept WHERE favorite) c
    WHERE EXISTS (SELECT 1 FROM users u WHERE u.id = c.user_id)
    ON CONFLICT DO NOTHING;

    INSERT INTO bookmarks (collection_id, user_id, subject_type, subject_id, created_at)
    SELECT c.id, v.user_id, v.subject_type, v.subject_id, max(v.saved_at)
    FROM carried v
    JOIN bookmark_collections c ON c.user_id = v.user_id AND (c.is_default OR c.is_favorites AND v.favorite OR c.id = v.collection_id)
    GROUP BY c.id, v.user_id, v.subject_type, v.subject_id
    ON CONFLICT (collection_id, subject_type, subject_id)
        DO UPDATE SET created_at = GREATEST(bookmarks.created_at, EXCLUDED.created_at);
    UPDATE bookmark_collections c SET item_count = held.items
    FROM (SELECT o.id, count(b.subject_id)::integer AS items
          FROM bookmark_collections o LEFT JOIN bookmarks b ON b.collection_id = o.id GROUP BY o.id) held
    WHERE held.id = c.id AND c.item_count <> held.items;
    INSERT INTO subject_stats (subject_type, subject_id, owner_id, bookmark_count)
    SELECT v.subject_type, v.subject_id, v.owner_id,
           (SELECT count(*) FROM bookmarks b JOIN bookmark_collections c ON c.id = b.collection_id
            WHERE b.subject_type = v.subject_type AND b.subject_id = v.subject_id AND c.is_default)
    FROM (SELECT DISTINCT subject_type, subject_id, owner_id FROM carried) v
    ON CONFLICT (subject_type, subject_id) DO UPDATE SET bookmark_count = EXCLUDED.bookmark_count;

    -- The copies, as `takedown::keep` makes them.
    INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
    SELECT k.action_id, 'engagement', 1, 'bookmarks',
           jsonb_build_array(c.id, k.subject_type, k.subject_id)::text, false,
           jsonb_build_object('collection_id', c.id, 'user_id', k.user_id, 'subject_type', k.subject_type,
                              'subject_id', k.subject_id, 'created_at', max(k.saved_at))
    FROM kept k
    JOIN bookmark_collections c ON c.user_id = k.user_id AND (c.is_default OR c.is_favorites AND k.favorite OR c.id = k.collection_id)
    GROUP BY k.action_id, c.id, k.user_id, k.subject_type, k.subject_id
    ON CONFLICT DO NOTHING;
    -- The numbers kept of each, or of what had none: the content comes back with the number it is told of.
    CREATE TEMPORARY TABLE kept_counts ON COMMIT DROP AS
    SELECT k.action_id, k.subject_type, k.subject_id,
           (SELECT count(*) FROM content_takedown_rows r JOIN bookmark_collections c ON c.id = (r.data ->> 'collection_id')::uuid
            WHERE r.action_id = k.action_id AND r.table_name = 'bookmarks' AND c.is_default
              AND r.data ->> 'subject_type' = k.subject_type::text AND r.data ->> 'subject_id' = k.subject_id::text) AS saves
    FROM (SELECT DISTINCT action_id, subject_type, subject_id FROM kept) k;
    INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
    SELECT k.action_id, 'engagement', 1, 'subject_stats', jsonb_build_array(k.subject_type, k.subject_id)::text, false,
           jsonb_build_object('subject_type', k.subject_type, 'subject_id', k.subject_id, 'bookmark_count', k.saves,
                              'owner_id', COALESCE(r.data ->> 'owner_id', r.data ->> 'author_id'))
    FROM kept_counts k
    JOIN content_takedown_rows r ON r.action_id = k.action_id AND NOT r.is_link AND r.data ->> 'id' = k.subject_id::text
         AND r.table_name = CASE k.subject_type WHEN 3 THEN 'notes' WHEN 6 THEN 'shorts' ELSE 'geo_places' END
    ON CONFLICT (action_id, table_name, is_link, row_key)
        DO UPDATE SET data = content_takedown_rows.data || jsonb_build_object('bookmark_count', EXCLUDED.data -> 'bookmark_count');

    -- A short says itself by how many it is saved.
    IF to_regclass('short_saves') IS NOT NULL THEN
        UPDATE shorts s SET save_count = n.saves
        FROM (SELECT o.id, COALESCE(t.bookmark_count, 0) AS saves
              FROM shorts o LEFT JOIN subject_stats t ON t.subject_type = 6 AND t.subject_id = o.id) n
        WHERE n.id = s.id AND s.save_count <> n.saves;
        UPDATE content_takedown_rows r SET data = r.data || jsonb_build_object('save_count', n.saves)
        FROM (SELECT o.id, COALESCE((t.data ->> 'bookmark_count')::bigint, 0) AS saves
              FROM content_takedown_rows o
              LEFT JOIN content_takedown_rows t ON t.action_id = o.action_id AND t.table_name = 'subject_stats' AND NOT t.is_link
                   AND t.data ->> 'subject_type' = '6' AND t.data ->> 'subject_id' = o.data ->> 'id'
              WHERE o.table_name = 'shorts' AND NOT o.is_link) n
        WHERE r.id = n.id;
    END IF;

    ALTER TABLE bookmark_collections ENABLE TRIGGER bookmark_collections_updated_at;
    DELETE FROM content_takedown_rows WHERE table_name IN ('short_saves', 'geo_saved_places', 'note_clips', 'note_clip_items');
    DROP TABLE IF EXISTS short_saves, geo_saved_places, note_clip_items, note_clips;
    DROP FUNCTION IF EXISTS note_clip_item_of_clip, note_clip_opened, note_clip_items_count;
    IF to_regclass('notes') IS NOT NULL THEN
        ALTER TABLE notes DROP COLUMN clip_count;
    END IF;
END
$$;
