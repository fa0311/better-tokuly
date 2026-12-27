-- The server published a community at `/c/<handle>` and a channel at `/channel/<handle>`; the pages are
-- `/g/<handle>` and `/c/<handle>` (`tokuly_core::pages`), and a community's staff pages are under `manage`.
-- Both addresses were published that way from the first day, so every stored `/c/…` is a community's and every
-- `/channel/…` a channel's. One expression decides each row, so no row is rewritten twice.
-- Here: a case's copy of where its subject was.
UPDATE moderation_cases
SET subject_path = CASE
        WHEN subject_path ~ '^/c/[^/?#]+/requests($|[?#])' THEN regexp_replace(subject_path, '^/c/([^/?#]+)/requests', '/g/\1/manage/requests')
        WHEN subject_path ~ '^/c/[^/?#]+/review($|[?#])' THEN regexp_replace(subject_path, '^/c/([^/?#]+)/review', '/g/\1/manage/queue')
        WHEN subject_path ~ '^/c/[^/?#]+/log($|[?#])' THEN regexp_replace(subject_path, '^/c/([^/?#]+)/log', '/g/\1/manage/log')
        WHEN subject_path LIKE '/c/%' THEN '/g/' || substr(subject_path, 4)
        ELSE '/c/' || substr(subject_path, 10)
    END
WHERE subject_path LIKE '/c/%' OR subject_path LIKE '/channel/%';
