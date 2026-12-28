-- Every event of a community becomes a plan of that community, under the ID it had, with its answers, waiting list,
-- cover, check-ins, address online and numbers; whatever another table said about the event (comments, reactions,
-- bookmarks, reports, notifications, cases, takedowns) says it about the plan. Nothing is left of the two tables.
--
-- The uploads first and in ID order, like everything that changes a hold.
SELECT count(*) FROM (
    SELECT a.id FROM media_assets a
    WHERE a.id IN (SELECT asset_id FROM media_asset_holders WHERE holder LIKE 'community:event:%')
    ORDER BY a.id FOR UPDATE
) locked;

INSERT INTO plans (
    id, community_id, host_id, title, description, start_kind, start_at, end_at, time_zone, sort_at, over_at,
    online, online_url, place_name, place_address, place_lat, place_lng, place_id, cover, cover_asset_id, capacity,
    remind_day_before, remind_minutes_before, day_before_due_at, before_due_at, day_before_sent_for, before_sent_for,
    status, cancelled_at, cancel_reason, removed_at, purged_at, like_count, comment_count,
    erased_going, erased_waitlisted, erased_interested, erased_attended,
    title_authors, place_authors, link_url, link_preview, link_checked_at, link_set_at, created_at, updated_at
)
SELECT
    e.id, e.community_id, e.organizer_id, e.title, e.description, 1, e.starts_at, e.ends_at,
    -- An event was written in nobody's time zone; its organiser's is the closest there is.
    COALESCE(NULLIF(u.time_zone, ''), 'Asia/Tokyo'), e.starts_at, e.ends_at,
    e.online, e.online_url, e.place_name, e.place_address, e.place_lat, e.place_lng, e.place_id, e.cover,
    e.cover_asset_id, e.capacity,
    true, 60,
    -- As the reminders of an event were due: once each, none for an event made after its moment, and no
    -- "tomorrow" after "soon".
    CASE WHEN ahead AND e.reminded_day_at IS NULL AND e.reminded_hour_at IS NULL
              AND e.starts_at > now() + interval '1 hour' AND e.created_at <= e.starts_at - interval '25 hours'
         THEN e.starts_at - interval '1 day' END,
    CASE WHEN ahead AND e.reminded_hour_at IS NULL AND e.created_at <= e.starts_at - interval '90 minutes'
         THEN e.starts_at - interval '1 hour' END,
    CASE WHEN e.reminded_day_at IS NOT NULL THEN e.starts_at END,
    CASE WHEN e.reminded_hour_at IS NOT NULL THEN e.starts_at END,
    CASE WHEN e.cancelled_at IS NULL THEN 1 ELSE 2 END, e.cancelled_at, e.cancel_reason, e.deleted_at, e.purged_at,
    e.like_count, e.comment_count,
    -- The counters kept the answers of accounts erased since.
    GREATEST(e.going_count - a.going, 0), GREATEST(e.waitlist_count - a.waitlisted, 0),
    GREATEST(e.interested_count - a.interested, 0), GREATEST(e.attended_count - a.attended, 0),
    CASE WHEN e.purged_at IS NULL THEN ARRAY[e.organizer_id] ELSE '{}' END,
    CASE WHEN e.place_name <> '' OR e.place_address <> '' THEN ARRAY[e.organizer_id] ELSE '{}' END,
    e.link_url, e.link_preview, e.link_checked_at, e.link_set_at, e.created_at, e.updated_at
FROM community_events e
JOIN users u ON u.id = e.organizer_id
CROSS JOIN LATERAL (
    SELECT e.deleted_at IS NULL AND e.cancelled_at IS NULL AND e.starts_at > now() AS ahead
) time
CROSS JOIN LATERAL (
    SELECT count(*) FILTER (WHERE status = 1) AS going, count(*) FILTER (WHERE status = 2) AS waitlisted,
           count(*) FILTER (WHERE status = 3) AS interested, count(*) FILTER (WHERE checked_in_at IS NOT NULL) AS attended
    FROM community_event_attendees WHERE event_id = e.id
) a;

-- AttendanceStatus to Rsvp: going, waitlisted, interested, not going (行かない is 行けない).
INSERT INTO plan_participants (
    plan_id, user_id, role, rsvp, responded_at, waitlisted_at, checked_in_at, checked_in_by, created_at
)
SELECT a.event_id, a.user_id, CASE WHEN a.user_id = e.organizer_id THEN 1 ELSE 3 END,
       CASE a.status WHEN 1 THEN 2 WHEN 2 THEN 5 WHEN 3 THEN 6 WHEN 4 THEN 4 END,
       a.responded_at, CASE WHEN a.status = 2 THEN COALESCE(a.queued_at, a.responded_at) END,
       a.checked_in_at, a.checked_in_by, a.responded_at
FROM community_event_attendees a JOIN community_events e ON e.id = a.event_id;

-- A takedown of a plan keeps the plan as it was, and its reversal takes the mark off (crates/plans/src/maintenance.rs).
-- An event had only the mark: what was taken down and not given back yet is kept as it was before.
DO
$$
BEGIN
    IF to_regclass('moderation_actions') IS NULL THEN
        RETURN;
    END IF;
    INSERT INTO content_takedowns (action_id, subject_type, subject_id, owner_id, taken_at)
    SELECT m.id, 19, e.id, m.target_user_id, m.created_at
    FROM moderation_actions m JOIN community_events e ON e.id = m.subject_id
    -- REMOVE_CONTENT of an event that was there until then.
    WHERE m.kind = 2 AND m.subject_type = 24 AND m.undone_at IS NULL AND e.purged_at IS NULL
      AND e.deleted_at >= (SELECT min(f.created_at) FROM moderation_actions f
                           WHERE f.kind = 2 AND f.subject_type = 24 AND f.subject_id = e.id)
    ON CONFLICT (action_id) DO NOTHING;
    INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
    SELECT k.action_id, 'plans', 1, 'plans', jsonb_build_array(p.id)::text, false,
           to_jsonb(p) || jsonb_build_object(
               'removed_at', NULL,
               'day_before_due_at', CASE WHEN p.status = 1 AND p.day_before_sent_for IS NULL AND p.before_sent_for IS NULL
                                         THEN p.start_at - interval '1 day' END,
               'before_due_at', CASE WHEN p.status = 1 AND p.before_sent_for IS NULL
                                     THEN p.start_at - interval '1 hour' END)
    FROM content_takedowns k JOIN plans p ON p.id = k.subject_id AND p.community_id IS NOT NULL
    WHERE k.subject_type = 19;
END
$$;

-- The cover is held by the plan. A new row beside the old one, so that nothing sees an upload that nobody holds.
INSERT INTO media_asset_holders
SELECT (jsonb_populate_record(h, jsonb_build_object('holder', 'plans:plan:' || substr(h.holder, 17)))).*
FROM media_asset_holders h WHERE h.holder LIKE 'community:event:%';
DELETE FROM media_asset_holders WHERE holder LIKE 'community:event:%';

-- SUBJECT_TYPE_COMMUNITY_EVENT (24) is SUBJECT_TYPE_PLAN (19), wherever a table names a subject. The page of an event
-- was /g/<community>/events/<id>; that of a plan is /plans/<id>.
DO
$$
DECLARE
    named record;
BEGIN
    FOR named IN
        SELECT c.table_name FROM information_schema.columns c
        JOIN information_schema.tables t USING (table_schema, table_name)
        WHERE c.table_schema = current_schema() AND c.column_name = 'subject_type' AND c.data_type = 'integer'
          AND t.table_type = 'BASE TABLE'
        ORDER BY c.table_name
    LOOP
        EXECUTE format('UPDATE %I SET subject_type = 19 WHERE subject_type = 24', named.table_name);
    END LOOP;
    -- (A test's database has the tables of the domains it names.)
    FOR named IN
        SELECT * FROM (VALUES ('notifications', 'path'), ('activities', 'path'), ('reports', 'subject_path'),
                              ('moderation_cases', 'subject_path'),
                              ('notifications', 'without_where_path')) AS pages (table_name, page)
        WHERE to_regclass(table_name) IS NOT NULL
    LOOP
        EXECUTE format(
            'UPDATE %1$I SET %2$I = regexp_replace(%2$I, %3$L, %4$L) WHERE %2$I ~ %3$L',
            named.table_name, named.page, '^/g/[^/]+/events/([0-9a-f]{8}-[0-9a-f-]{27})', '/plans/\1'
        );
    END LOOP;
    -- What a takedown keeps of what hung on an event (its comments, their reactions) is put back as it was kept.
    FOR named IN
        SELECT DISTINCT r.table_name,
               (SELECT k.place - 1 FROM pg_index i CROSS JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS k (attnum, place)
                JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.attnum
                WHERE i.indisprimary AND i.indrelid = to_regclass(r.table_name) AND a.attname = 'subject_type') AS place
        FROM content_takedown_rows r WHERE r.data ->> 'subject_type' = '24'
    LOOP
        UPDATE content_takedown_rows r
        SET data = jsonb_set(r.data, '{subject_type}', '19'),
            row_key = CASE WHEN named.place IS NULL THEN r.row_key
                           ELSE jsonb_set(r.row_key::jsonb, ARRAY[named.place::text], '19')::text END
        WHERE r.table_name = named.table_name AND r.data ->> 'subject_type' = '24';
    END LOOP;
END
$$;
DO
$$
BEGIN
    -- The staff's log names a subject in words of its own.
    IF to_regclass('admin_audit_log') IS NOT NULL THEN
        UPDATE admin_audit_log SET target_id = '19' || substr(target_id, 3)
        WHERE target_type = 'subject' AND target_id LIKE '24:%';
    END IF;
    IF to_regclass('notifications') IS NOT NULL THEN
        UPDATE notifications SET data = data - 'event_id' || jsonb_build_object('plan_id', data -> 'event_id')
        WHERE subject_type = 19 AND data ? 'event_id';
        -- Likes and comments gather in one notification by a key that names what they are of.
        UPDATE notifications SET collapse_key = regexp_replace(collapse_key, ':24:([0-9a-f]{8}-[0-9a-f-]{27})', ':19:\1')
        WHERE collapse_key ~ ':24:[0-9a-f]{8}-';
    END IF;
    IF to_regclass('activities') IS NOT NULL THEN
        UPDATE activities SET data = data - 'event_id' || jsonb_build_object('plan_id', data -> 'event_id')
        WHERE subject_type = 19 AND data ? 'event_id';
    END IF;
END
$$;
-- What was said and not yet delivered.
UPDATE outbox SET data = jsonb_set(data, '{subject_type}', '19') WHERE data -> 'subject_type' = '24';
UPDATE outbox
SET data = regexp_replace(data::text, '"/g/[^/"]+/events/([0-9a-f]{8}-[0-9a-f-]{27})', '"/plans/\1', 'g')::jsonb
WHERE data::text ~ '"/g/[^/"]+/events/[0-9a-f]{8}-';

-- The links in the texts that were moved are walked with those of plans: again, where the walk over events had not
-- finished.
DELETE FROM media_text_walks
WHERE table_name = 'plans'
  AND EXISTS (SELECT 1 FROM media_text_walks WHERE table_name = 'community_events' AND done_at IS NULL);
DELETE FROM media_text_walks WHERE table_name = 'community_events';

-- How long a check-in code stands is a setting of plans.
UPDATE server_settings SET section = 'plans' WHERE section = 'community' AND key = 'check_in_code_seconds';
UPDATE server_setting_changes SET section = 'plans' WHERE section = 'community' AND key = 'check_in_code_seconds';

ALTER TABLE community_moderation_log RENAME COLUMN event_id TO plan_id;

DO
$$
BEGIN
    IF (SELECT count(*) FROM community_events) <> (SELECT count(*) FROM plans WHERE community_id IS NOT NULL)
       OR (SELECT count(*) FROM community_event_attendees)
          <> (SELECT count(*) FROM plan_participants m JOIN plans p ON p.id = m.plan_id WHERE p.community_id IS NOT NULL)
    THEN
        RAISE EXCEPTION 'not every event became a plan';
    END IF;
END
$$;
DROP TABLE community_event_attendees;
DROP TABLE community_events;
