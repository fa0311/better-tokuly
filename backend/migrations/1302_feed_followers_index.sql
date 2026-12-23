-- no-transaction
-- A list of other people's entries asks which of them are about content made
-- from something else (a short from a clip), by author and time.
CREATE INDEX CONCURRENTLY IF NOT EXISTS activities_subject_type ON activities (user_id, subject_type, occurred_at DESC) WHERE subject_id IS NOT NULL;
