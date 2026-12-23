-- Cases that the screening of uploads opened by itself (admin/src/screening.rs).
ALTER TABLE moderation_cases
    ADD COLUMN automatic   boolean NOT NULL DEFAULT false,
    -- An upload on the list of known hashes: first in every order of the queue.
    ADD COLUMN urgent      boolean NOT NULL DEFAULT false,
    -- The upload is withheld until the case is decided; its owner was told so
    -- and is told the outcome.
    ADD COLUMN upload_held boolean NOT NULL DEFAULT false;

-- The queue's orders, urgent cases first.
CREATE INDEX moderation_cases_recent_first ON moderation_cases (status, urgent DESC, last_reported_at DESC, id DESC);
CREATE INDEX moderation_cases_oldest_first ON moderation_cases (status, urgent DESC, created_at, id);
CREATE INDEX moderation_cases_most_reported_first ON moderation_cases (status, urgent DESC, report_count DESC, id DESC);
DROP INDEX moderation_cases_recent, moderation_cases_oldest, moderation_cases_most_reported;
