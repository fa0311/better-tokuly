-- Whether a thread may be listed for everyone (search) when its community is
-- public. Decided when the thread is posted, by its author's age that day
-- (the reach policy: under 16 nothing a person posts is listed); threads
-- posted before keep being listed.
ALTER TABLE community_threads ADD COLUMN listed boolean NOT NULL DEFAULT true;
