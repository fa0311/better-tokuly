-- The server published a community at `/c/<handle>` and a channel at `/channel/<handle>`; the pages are
-- `/g/<handle>` and `/c/<handle>` (`tokuly_core::pages`), and a community's staff pages are under `manage`.
-- Both addresses were published that way from the first day, so every stored `/c/…` is a community's and every
-- `/channel/…` a channel's. One expression decides each row, so no row is rewritten twice.
-- Here: the documents of the search, which then reach the index again.
UPDATE search_documents
SET doc = jsonb_set(doc, '{path}', to_jsonb(CASE
        WHEN (doc ->> 'path') ~ '^/c/[^/?#]+/requests($|[?#])' THEN regexp_replace((doc ->> 'path'), '^/c/([^/?#]+)/requests', '/g/\1/manage/requests')
        WHEN (doc ->> 'path') ~ '^/c/[^/?#]+/review($|[?#])' THEN regexp_replace((doc ->> 'path'), '^/c/([^/?#]+)/review', '/g/\1/manage/queue')
        WHEN (doc ->> 'path') ~ '^/c/[^/?#]+/log($|[?#])' THEN regexp_replace((doc ->> 'path'), '^/c/([^/?#]+)/log', '/g/\1/manage/log')
        WHEN (doc ->> 'path') LIKE '/c/%' THEN '/g/' || substr((doc ->> 'path'), 4)
        ELSE '/c/' || substr((doc ->> 'path'), 10)
    END)),
    generation = generation + 1,
    queued_at = now()
WHERE doc ->> 'path' LIKE '/c/%' OR doc ->> 'path' LIKE '/channel/%';
