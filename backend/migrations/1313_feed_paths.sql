-- The server published a community at `/c/<handle>` and a channel at `/channel/<handle>`; the pages are
-- `/g/<handle>` and `/c/<handle>` (`tokuly_core::pages`), and a community's staff pages are under `manage`.
-- Both addresses were published that way from the first day, so every stored `/c/…` is a community's and every
-- `/channel/…` a channel's. One expression decides each row, so no row is rewritten twice.
-- Here: where an entry of the activity feed leads.
UPDATE activities
SET path = CASE
        WHEN path ~ '^/c/[^/?#]+/requests($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/requests', '/g/\1/manage/requests')
        WHEN path ~ '^/c/[^/?#]+/review($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/review', '/g/\1/manage/queue')
        WHEN path ~ '^/c/[^/?#]+/log($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/log', '/g/\1/manage/log')
        WHEN path LIKE '/c/%' THEN '/g/' || substr(path, 4)
        ELSE '/c/' || substr(path, 10)
    END
WHERE path LIKE '/c/%' OR path LIKE '/channel/%';
