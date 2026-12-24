-- When the event behind an entry was committed: of two requests with one
-- collapse key the one that committed last is what the entry says.
-- `occurred_at` is when the producer's transaction began, which the inbox
-- sorts by and an audience change is compared with.
ALTER TABLE notifications ADD COLUMN committed_at timestamptz;

COMMENT ON COLUMN notifications.committed_at IS
    'When the latest event folded into the entry was committed; NULL (stored before this column): not known, no earlier than `occurred_at`.';
