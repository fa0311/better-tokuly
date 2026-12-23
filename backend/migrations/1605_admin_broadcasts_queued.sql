-- The mark that a broadcast is queued is written with its job now, and no
-- longer looked at again after an hour. One that is not finished is queued once
-- more: its job may have been lost, and it goes on from its cursor.
UPDATE announcements SET broadcast_queued_at = NULL
WHERE notify_users AND notified_at IS NULL AND broadcast_queued_at IS NOT NULL;
