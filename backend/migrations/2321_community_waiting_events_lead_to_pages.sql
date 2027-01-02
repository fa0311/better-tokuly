-- What was said and not yet delivered leads to the pages there are (#4127). 2318 promised it of events of communities,
-- and looked for an address that no release wrote; 1101, 1211, 1313, 1505 and 1616 moved what is stored and not what
-- waits. It is in this domain's range because it has to come after all of them, on an update from any release.
--
-- Until the pages moved, `/c/<handle>` was a community and `/channel/<handle>` a channel. Now `/c/<handle>` is a channel,
-- so the address alone does not say which of the two was meant. The event does: every event with the address of a
-- community, a thread or a reply names that as what it is about (`subject`, `subject_type`, `kind` of a search
-- document), and one with the address of a channel names the channel. An event about a community with an address under
-- `/c/` is therefore from before, whenever it was written, and one about anything else under `/c/` is a channel's.
-- Three kinds of address need no such word, as no channel ever had them: `/channel/…`, `/c/<handle>/t/<thread>` and
-- `/c/<handle>/events/<id>`.
--
-- Each address is decided once, by one expression, so what became `/c/<channel>` is not read as a community's.
CREATE FUNCTION page_it_moved_to(path text, of_community boolean) RETURNS text
    LANGUAGE sql IMMUTABLE AS
$$
    SELECT CASE
        WHEN path LIKE '/channel/_%' THEN '/c/' || substr(path, 10)
        WHEN path ~ '^/c/[^/?#]+/events/[0-9a-f]{8}-[0-9a-f-]{27}'
            THEN regexp_replace(path, '^/c/[^/?#]+/events/', '/plans/')
        WHEN path NOT LIKE '/c/_%' OR NOT (of_community OR path ~ '^/c/[^/?#]+/t/') THEN path
        WHEN path ~ '^/c/[^/?#]+/requests($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/requests', '/g/\1/manage/requests')
        WHEN path ~ '^/c/[^/?#]+/review($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/review', '/g/\1/manage/queue')
        WHEN path ~ '^/c/[^/?#]+/log($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/log', '/g/\1/manage/log')
        ELSE '/g/' || substr(path, 4)
    END
$$;

-- Notifications, entries of the activity log, search documents and reports: the events that carry an address.
-- 21 to 24: a community, its thread, its reply, and its event until 2318.
UPDATE outbox o
SET data = jsonb_set(o.data, f.field, to_jsonb(f.moved))
FROM (
    SELECT w.seq, a.field, page_it_moved_to(w.data #>> a.field, a.of_community) AS moved
    FROM outbox w
    CROSS JOIN LATERAL (VALUES
        ('notify.requested', '{path}'::text[], COALESCE(w.data #>> '{subject,0}' IN ('21', '22', '23', '24'), false)),
        ('activity.recorded', '{path}', COALESCE(w.data #>> '{subject,0}' IN ('21', '22', '23', '24'), false)),
        ('search.changed', '{doc,path}', COALESCE(w.data ->> 'kind' IN ('community', 'thread'), false)),
        ('engagement.report.created', '{subject_path}', COALESCE(w.data ->> 'subject_type' IN ('21', '22', '23', '24'), false))
    ) AS a (topic, field, of_community)
    WHERE w.topic = a.topic AND w.data #>> a.field ~ '^/(c|channel)/'
) f
WHERE o.seq = f.seq AND o.data #>> f.field <> f.moved;

DROP FUNCTION page_it_moved_to(text, boolean);

-- An event of a community is a plan (2318), and a notification or an entry about one says so as those do that 2318
-- found stored: by what it is about, by the plan's ID in its data, and by the key under which likes and comments gather.
UPDATE outbox
SET data = jsonb_set(data, '{subject,0}', '19')
    || CASE WHEN data -> 'data' ? 'event_id'
            THEN jsonb_build_object('data', (data -> 'data') - 'event_id' || jsonb_build_object('plan_id', data -> 'data' -> 'event_id'))
            ELSE '{}' END
    || CASE WHEN data ->> 'collapse_key' ~ ':24:[0-9a-f]{8}-'
            THEN jsonb_build_object('collapse_key',
                                    regexp_replace(data ->> 'collapse_key', ':24:([0-9a-f]{8}-[0-9a-f-]{27})', ':19:\1'))
            ELSE '{}' END
WHERE topic IN ('notify.requested', 'activity.recorded') AND data #>> '{subject,0}' = '24';
