-- Seven kinds of notification led to pages that never existed; the server publishes the right address since
-- #2796. Here: the notifications stored before that. The eighth address corrected there, a mission's, is
-- worked out whenever it is asked for and is stored nowhere; `without_where_path` only ever holds a friend on
-- the map. One expression decides each row, and an address is replaced only as a whole.
UPDATE notifications
SET path = CASE
        WHEN path = '/safety/alerts' THEN '/map?panel=safety'
        WHEN path = '/quest/seasons' THEN '/quest/ranking'
        WHEN path = '/settings/developer/tokens' THEN '/developers/tokens'
        WHEN path = '/settings/apps' THEN '/developers/authorized'
        WHEN path LIKE '/studio/shorts/%' THEN regexp_replace(path, '^/studio/shorts/', '/shorts/studio/')
        ELSE regexp_replace(path, '^/settings/developer/', '/developers/')
    END
WHERE path IN ('/safety/alerts', '/quest/seasons', '/settings/developer/tokens', '/settings/apps')
   OR path ~ '^/studio/shorts/[0-9A-Za-z]+$'
   OR path ~ '^/settings/developer/(apps|webhooks)/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
