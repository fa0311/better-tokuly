-- The server published a community at `/c/<handle>` and a channel at `/channel/<handle>`; the pages are
-- `/g/<handle>` and `/c/<handle>` (`tokuly_core::pages`), and a community's staff pages are under `manage`.
-- Both addresses were published that way from the first day, so every stored `/c/…` is a community's and every
-- `/channel/…` a channel's. One expression decides each row, so no row is rewritten twice.
-- Here: where a notification leads, and where it leads for someone who may not have its place.
UPDATE notifications
SET path = CASE
        WHEN path ~ '^/c/[^/?#]+/requests($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/requests', '/g/\1/manage/requests')
        WHEN path ~ '^/c/[^/?#]+/review($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/review', '/g/\1/manage/queue')
        WHEN path ~ '^/c/[^/?#]+/log($|[?#])' THEN regexp_replace(path, '^/c/([^/?#]+)/log', '/g/\1/manage/log')
        WHEN path LIKE '/c/%' THEN '/g/' || substr(path, 4)
        ELSE '/c/' || substr(path, 10)
    END
WHERE path LIKE '/c/%' OR path LIKE '/channel/%';

UPDATE notifications
SET without_where_path = CASE
        WHEN without_where_path ~ '^/c/[^/?#]+/requests($|[?#])' THEN regexp_replace(without_where_path, '^/c/([^/?#]+)/requests', '/g/\1/manage/requests')
        WHEN without_where_path ~ '^/c/[^/?#]+/review($|[?#])' THEN regexp_replace(without_where_path, '^/c/([^/?#]+)/review', '/g/\1/manage/queue')
        WHEN without_where_path ~ '^/c/[^/?#]+/log($|[?#])' THEN regexp_replace(without_where_path, '^/c/([^/?#]+)/log', '/g/\1/manage/log')
        WHEN without_where_path LIKE '/c/%' THEN '/g/' || substr(without_where_path, 4)
        ELSE '/c/' || substr(without_where_path, 10)
    END
WHERE without_where_path LIKE '/c/%' OR without_where_path LIKE '/channel/%';
