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

-- A notification, its push or an entry of the activity log (21 to 24: about a community, its thread, its reply, and its
-- event until 2318). An event of a community is a plan (2318), and what is about one says so as what 2318 found stored
-- does: by what it is about, by the plan's ID in its data, and by the key under which likes and comments gather.
CREATE FUNCTION said_of_today(said jsonb) RETURNS jsonb
    LANGUAGE sql IMMUTABLE AS
$$
    SELECT said
        || CASE WHEN said ->> 'path' ~ '^/(c|channel)/'
                THEN jsonb_build_object('path', page_it_moved_to(
                    said ->> 'path', COALESCE(said #>> '{subject,0}' IN ('21', '22', '23', '24'), false)))
                ELSE '{}' END
        || CASE WHEN said #>> '{subject,0}' = '24'
                THEN jsonb_build_object('subject', jsonb_set(said -> 'subject', '{0}', '19'))
                ELSE '{}' END
        || CASE WHEN said #>> '{subject,0}' = '24' AND said -> 'data' ? 'event_id'
                THEN jsonb_build_object('data', (said -> 'data') - 'event_id'
                                                || jsonb_build_object('plan_id', said #> '{data,event_id}'))
                ELSE '{}' END
        || CASE WHEN said #>> '{subject,0}' = '24' AND said ->> 'collapse_key' ~ ':24:[0-9a-f]{8}-'
                THEN jsonb_build_object('collapse_key', regexp_replace(
                    said ->> 'collapse_key', ':24:([0-9a-f]{8}-[0-9a-f-]{27})', ':19:\1'))
                ELSE '{}' END
$$;

-- The events that carry an address.
UPDATE outbox SET data = said_of_today(data)
WHERE topic IN ('notify.requested', 'activity.recorded') AND data <> said_of_today(data);

UPDATE outbox
SET data = jsonb_set(data, '{doc,path}', to_jsonb(page_it_moved_to(
    data #>> '{doc,path}', COALESCE(data ->> 'kind' IN ('community', 'thread'), false))))
WHERE topic = 'search.changed' AND data #>> '{doc,path}' ~ '^/(c|channel)/';

UPDATE outbox
SET data = jsonb_set(data, '{subject_path}', to_jsonb(page_it_moved_to(
    data ->> 'subject_path', COALESCE(data ->> 'subject_type' IN ('21', '22', '23', '24'), false))))
WHERE topic = 'engagement.report.created' AND data ->> 'subject_path' ~ '^/(c|channel)/';

-- A push that waits as a job has the address, the subject, the data and the key of the notification it was made from.
-- Also one that a process died with or that was given up on: it is done again, or can be sent round again.
UPDATE graphile_worker._private_jobs j
SET payload = said_of_today(j.payload::jsonb)::json
FROM graphile_worker._private_tasks t
WHERE t.id = j.task_id AND t.identifier IN ('notify.push', 'notify.push_urgent')
  AND j.payload::jsonb <> said_of_today(j.payload::jsonb);

DROP FUNCTION said_of_today(jsonb);
DROP FUNCTION page_it_moved_to(text, boolean);
